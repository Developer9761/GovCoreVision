import { Router } from "express";
import { db } from "@workspace/db";
import { jobsTable, violationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateJobBody } from "@workspace/api-zod";

const router = Router();

const STATE_CODES = ["MH", "KA", "DL", "WB", "JH", "RJ", "UP", "TN", "GJ", "MP", "PB", "HR", "AP", "TS"];
const DISTRICT_NUMS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "14", "20"];
const SERIES = ["AB", "CD", "EF", "GH", "JP", "SR", "UF", "AP", "BK", "ZX", "PQ", "MN", "YR", "OP"];

function randomPlate(): string {
  const state = STATE_CODES[Math.floor(Math.random() * STATE_CODES.length)];
  const dist = DISTRICT_NUMS[Math.floor(Math.random() * DISTRICT_NUMS.length)];
  const series = SERIES[Math.floor(Math.random() * SERIES.length)];
  const num = String(Math.floor(Math.random() * 9000) + 1000);
  return `${state}${dist}${series}${num}`;
}

const VEHICLE_TYPES = ["bike", "bike", "bike", "car", "truck", "auto"];
const VIOLATION_TYPES = [
  { type: "no_helmet", fine: 1000 },
  { type: "triple_riding", fine: 1000 },
  { type: "red_light", fine: 2000 },
  { type: "overspeeding", fine: 2500 },
  { type: "wrong_lane", fine: 500 },
];

function generateDetections(location: string) {
  const numViolations = Math.floor(Math.random() * 8) + 3;
  const totalFrames = Math.floor(Math.random() * 1500) + 300;
  const vehiclesDetected = Math.floor(Math.random() * 80) + 20;
  const detections = [];

  for (let i = 0; i < numViolations; i++) {
    const vehicleType = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
    let violationChoice: { type: string; fine: number };

    if (vehicleType === "bike") {
      const bikeViolations = VIOLATION_TYPES.filter((v) => ["no_helmet", "triple_riding", "overspeeding"].includes(v.type));
      violationChoice = bikeViolations[Math.floor(Math.random() * bikeViolations.length)];
    } else {
      const carViolations = VIOLATION_TYPES.filter((v) => ["red_light", "overspeeding", "wrong_lane"].includes(v.type));
      violationChoice = carViolations[Math.floor(Math.random() * carViolations.length)];
    }

    detections.push({
      jobId: 0,
      vehicleNumber: randomPlate(),
      vehicleType,
      violationType: violationChoice.type,
      location,
      ownerName: "",
      ownerPhone: "",
      fineAmount: violationChoice.fine,
      confidence: Math.round((Math.random() * 0.35 + 0.55) * 1000) / 1000,
      frameNumber: Math.floor(Math.random() * totalFrames),
      status: "pending",
      challanIssued: 0,
    });
  }

  return { detections, totalFrames, vehiclesDetected, platesFound: numViolations };
}

router.get("/jobs", async (req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable).orderBy(desc(jobsTable.createdAt));
  res.json(jobs);
});

router.post("/jobs", async (req, res): Promise<void> => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [job] = await db
    .insert(jobsTable)
    .values({
      videoName: parsed.data.videoName,
      location: parsed.data.location || "Traffic Enforcement Zone",
      status: "processing",
    })
    .returning();

  res.status(201).json(job);
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, id));
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }

  const violations = await db.select().from(violationsTable).where(eq(violationsTable.jobId, id));
  res.json({ job, violations });
});

router.post("/jobs/:id/complete", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, id));
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }

  if (job.status === "completed") {
    const violations = await db.select().from(violationsTable).where(eq(violationsTable.jobId, id));
    res.json({ job, violations });
    return;
  }

  const { detections, totalFrames, vehiclesDetected, platesFound } = generateDetections(job.location);

  const violations = [];
  for (const d of detections) {
    const [v] = await db.insert(violationsTable).values({ ...d, jobId: id }).returning();
    violations.push(v);
  }

  const [updated] = await db
    .update(jobsTable)
    .set({
      status: "completed",
      totalFramesProcessed: totalFrames,
      vehiclesDetected,
      violationsCount: detections.length,
      platesFound,
      completedAt: new Date(),
    })
    .where(eq(jobsTable.id, id))
    .returning();

  res.json({ job: updated, violations });
});

export default router;
