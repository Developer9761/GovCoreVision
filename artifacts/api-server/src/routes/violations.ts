import { Router } from "express";
import { db } from "@workspace/db";
import { violationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListViolationsQueryParams, CreateViolationBody } from "@workspace/api-zod";

const router = Router();

router.get("/violations", async (req, res): Promise<void> => {
  const parsed = ListViolationsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let violations = await db.select().from(violationsTable).orderBy(desc(violationsTable.createdAt));

  if (params.jobId) {
    violations = violations.filter((v) => v.jobId === params.jobId);
  }
  if (params.status) {
    violations = violations.filter((v) => v.status === params.status);
  }

  res.json(violations);
});

router.post("/violations", async (req, res): Promise<void> => {
  const parsed = CreateViolationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [violation] = await db.insert(violationsTable).values({
    ...parsed.data,
    status: "pending",
    challanIssued: 0,
  }).returning();
  res.status(201).json(violation);
});

router.get("/violations/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
  const [violation] = await db.select().from(violationsTable).where(eq(violationsTable.id, id));
  if (!violation) { res.status(404).json({ error: "Violation not found" }); return; }
  res.json(violation);
});

export default router;
