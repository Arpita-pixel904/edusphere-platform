import { Router } from "express";
import { jobQueue } from "../queue/jobQueue.js";

const router = Router();

router.get("/", (req, res) => {
  res.json(jobQueue.getStats());
});

router.post("/enqueue", (req, res) => {
  const { type, payload = {} } = req.body || {};
  if (!type || typeof type !== "string") {
    return res.status(400).json({ error: "Job type is required." });
  }
  const job = jobQueue.enqueue(type, payload);
  return res.status(202).json({ job });
});

router.post("/drain", async (req, res) => {
  const processed = await jobQueue.drainAll();
  return res.json({
    processedCount: processed.length,
    jobs: processed,
    stats: jobQueue.getStats()
  });
});

export default router;