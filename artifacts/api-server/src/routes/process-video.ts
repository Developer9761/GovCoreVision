import { Router } from "express";
import { ProcessVideoBody } from "@workspace/api-zod";

const router = Router();

const vehicleTypes = ["bike", "car", "truck"];
const violationTypes = ["no_helmet", "triple_riding", "red_light"];

function generateSimulatedDetections() {
  const numViolations = Math.floor(Math.random() * 5) + 2;
  const violations = [];

  for (let i = 0; i < numViolations; i++) {
    const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
    let violationType: string;

    if (vehicleType === "bike") {
      violationType = Math.random() > 0.5 ? "no_helmet" : "triple_riding";
    } else {
      violationType = "red_light";
    }

    violations.push({
      frameNumber: Math.floor(Math.random() * 1000) + 1,
      vehicleType,
      violationType,
      confidence: Math.round((Math.random() * 0.3 + 0.7) * 100) / 100,
      boundingBox: {
        x: Math.round(Math.random() * 800),
        y: Math.round(Math.random() * 400),
        width: Math.round(Math.random() * 150 + 50),
        height: Math.round(Math.random() * 150 + 50),
      },
    });
  }

  return violations;
}

router.post("/process-video", async (req, res): Promise<void> => {
  const parsed = ProcessVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const violationsFound = generateSimulatedDetections();

  res.json({
    totalFramesProcessed: Math.floor(Math.random() * 2000) + 500,
    vehiclesDetected: Math.floor(Math.random() * 30) + 10,
    violationsFound,
  });
});

export default router;
