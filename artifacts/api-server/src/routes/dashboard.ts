import { Router } from "express";
import { db } from "@workspace/db";
import { violationsTable, challansTable, jobsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable);
  const challans = await db.select().from(challansTable);

  const analysesDone = jobs.filter((j) => j.status === "completed").length;
  const inProgress = jobs.filter((j) => j.status === "processing").length;
  const challansPending = challans.filter((c) => c.status === "pending").length;
  const challansSent = challans.filter((c) => c.status === "paid").length;
  const totalFineAmount = challans.reduce((s, c) => s + (c.fineAmount || 0), 0);
  const collectedAmount = challans.filter((c) => c.status === "paid").reduce((s, c) => s + (c.fineAmount || 0), 0);

  res.json({ analysesDone, inProgress, challansPending, challansSent, totalFineAmount, collectedAmount });
});

router.get("/dashboard/recent-violations", async (req, res): Promise<void> => {
  const violations = await db.select().from(violationsTable).orderBy(desc(violationsTable.createdAt)).limit(10);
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
