import { Router } from "express";
import { db } from "@workspace/db";
import { challansTable, violationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListChallansQueryParams,
  CreateChallanBody,
  GetChallanParams,
  PayChallanParams,
  PayChallanBody,
} from "@workspace/api-zod";
import crypto from "crypto";

const router = Router();

function generateChallanNumber(): string {
  const prefix = "ECH";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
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

  const [violation] = await db
    .select()
    .from(violationsTable)
    .where(eq(violationsTable.id, parsed.data.violationId));

  if (!violation) {
    res.status(404).json({ error: "Violation not found" });
    return;
  }

  const challanNumber = generateChallanNumber();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);

  const qrCodeData = JSON.stringify({
    challanNumber,
    amount: violation.fineAmount,
    vehicleNumber: violation.vehicleNumber,
    paymentUrl: `pay/${challanNumber}`,
  });

  const [challan] = await db
    .insert(challansTable)
    .values({
      violationId: parsed.data.violationId,
      challanNumber,
      vehicleNumber: violation.vehicleNumber,
      ownerName: violation.ownerName,
      ownerPhone: violation.ownerPhone,
      violationType: violation.violationType,
      fineAmount: violation.fineAmount,
      qrCodeData,
      dueDate,
    })
    .returning();

  res.status(201).json(challan);
});

router.get("/challans/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [challan] = await db.select().from(challansTable).where(eq(challansTable.id, id));
  if (!challan) {
    res.status(404).json({ error: "Challan not found" });
    return;
  }

  res.json(challan);
});

router.post("/challans/:id/pay", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const parsed = PayChallanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [challan] = await db.select().from(challansTable).where(eq(challansTable.id, id));
  if (!challan) {
    res.status(404).json({ error: "Challan not found" });
    return;
  }

  if (challan.status === "paid") {
    res.status(400).json({ error: "Challan already paid" });
    return;
  }

  const transactionId = parsed.data.transactionId || `TXN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const paidAt = new Date();

  await db
    .update(challansTable)
    .set({ status: "paid", paidAt })
    .where(eq(challansTable.id, id));

  await db
    .update(violationsTable)
    .set({ status: "resolved" })
    .where(eq(violationsTable.id, challan.violationId));

  res.json({
    success: true,
    challanId: id,
    transactionId,
    paidAt: paidAt.toISOString(),
    message: "Payment processed successfully",
  });
});

export default router;
