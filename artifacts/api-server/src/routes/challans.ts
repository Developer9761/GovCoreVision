import { Router } from "express";
import { db } from "@workspace/db";
import { challansTable, violationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListChallansQueryParams,
  CreateChallanBody,
  PayChallanBody,
} from "@workspace/api-zod";
import crypto from "crypto";

const router = Router();

let challanCounter = 1000;

async function getNextChallanNumber(): Promise<string> {
  const existing = await db.select().from(challansTable).orderBy(desc(challansTable.id)).limit(1);
  const next = existing.length > 0 ? (existing[0].id + 1001) : 1001;
  const year = new Date().getFullYear();
  return `TFC/${year}/${String(next).padStart(6, "0")}`;
}

router.get("/challans", async (req, res): Promise<void> => {
  const parsed = ListChallansQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let challans = await db.select().from(challansTable).orderBy(desc(challansTable.createdAt));

  if (params.status && params.status !== "all") {
    challans = challans.filter((c) => c.status === params.status);
  }

  res.json(challans);
});

router.post("/challans", async (req, res): Promise<void> => {
  const parsed = CreateChallanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const challanNumber = await getNextChallanNumber();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);

  const qrCodeData = JSON.stringify({
    challanNumber,
    amount: parsed.data.fineAmount,
    vehicleNumber: parsed.data.vehicleNumber,
    paymentUrl: `pay/challan/${challanNumber}`,
    timestamp: Date.now(),
  });

  const [challan] = await db
    .insert(challansTable)
    .values({
      violationId: parsed.data.violationId,
      challanNumber,
      vehicleNumber: parsed.data.vehicleNumber,
      ownerName: parsed.data.ownerName || "",
      ownerPhone: parsed.data.ownerPhone || "",
      violationType: parsed.data.violationType,
      fineAmount: parsed.data.fineAmount,
      location: parsed.data.location || "Traffic Enforcement Zone",
      officer: parsed.data.officer || "AI Detection System",
      qrCodeData,
      dueDate,
    })
    .returning();

  await db
    .update(violationsTable)
    .set({ challanIssued: 1 })
    .where(eq(violationsTable.id, parsed.data.violationId));

  res.status(201).json(challan);
});

router.get("/challans/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [challan] = await db.select().from(challansTable).where(eq(challansTable.id, id));
  if (!challan) { res.status(404).json({ error: "Challan not found" }); return; }

  res.json(challan);
});

router.post("/challans/:id/pay", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = PayChallanBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [challan] = await db.select().from(challansTable).where(eq(challansTable.id, id));
  if (!challan) { res.status(404).json({ error: "Challan not found" }); return; }
  if (challan.status === "paid") { res.status(400).json({ error: "Already paid" }); return; }

  const transactionId = parsed.data.transactionId || `PAY-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const paidAt = new Date();

  await db.update(challansTable).set({ status: "paid", paidAt }).where(eq(challansTable.id, id));
  await db.update(violationsTable).set({ status: "resolved" }).where(eq(violationsTable.id, challan.violationId));

  res.json({ success: true, challanId: id, transactionId, paidAt: paidAt.toISOString(), message: "Payment successful" });
});

router.post("/challans/:id/sms", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [challan] = await db.select().from(challansTable).where(eq(challansTable.id, id));
  if (!challan) { res.status(404).json({ error: "Challan not found" }); return; }

  await db.update(challansTable).set({ smsSent: 1 }).where(eq(challansTable.id, id));

  res.json({ success: true, challanId: id, message: `SMS sent to ${challan.ownerPhone || "vehicle owner"} for challan ${challan.challanNumber}` });
});

export default router;
