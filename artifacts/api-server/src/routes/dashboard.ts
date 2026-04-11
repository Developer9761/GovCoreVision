import { Router } from "express";
import { db } from "@workspace/db";
import { violationsTable, challansTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const violations = await db.select().from(violationsTable);
  const challans = await db.select().from(challansTable);

  const totalViolations = violations.length;
  const pendingViolations = violations.filter((v) => v.status === "pending").length;
  const resolvedViolations = violations.filter((v) => v.status === "resolved").length;
  const totalChallans = challans.length;
  const unpaidChallans = challans.filter((c) => c.status === "unpaid").length;
  const paidChallans = challans.filter((c) => c.status === "paid").length;
  const totalFineAmount = challans.reduce((sum, c) => sum + (c.fineAmount || 0), 0);
  const collectedAmount = challans
    .filter((c) => c.status === "paid")
    .reduce((sum, c) => sum + (c.fineAmount || 0), 0);
  const pendingAmount = totalFineAmount - collectedAmount;

  res.json({
    totalViolations,
    pendingViolations,
    resolvedViolations,
    totalChallans,
    unpaidChallans,
    paidChallans,
    totalFineAmount,
    collectedAmount,
    pendingAmount,
  });
});

router.get("/dashboard/recent-violations", async (req, res): Promise<void> => {
  const violations = await db
    .select()
    .from(violationsTable)
    .orderBy(desc(violationsTable.createdAt))
    .limit(10);

  res.json(violations);
});

router.get("/dashboard/violation-stats", async (req, res): Promise<void> => {
  const violations = await db.select().from(violationsTable);
  const total = violations.length;

  const typeCounts: Record<string, number> = {};
  for (const v of violations) {
    typeCounts[v.violationType] = (typeCounts[v.violationType] || 0) + 1;
  }

  const stats = Object.entries(typeCounts).map(([type, count]) => ({
    type,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100 * 10) / 10 : 0,
  }));

  res.json(stats);
});

export default router;
