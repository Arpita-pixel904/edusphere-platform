import { Router } from "express";
import { metricsRegistry } from "../observability/metricsRegistry.js";
import { getRecentLogs } from "../observability/logger.js";
import { appCache } from "../cache/cacheService.js";
import { jobQueue } from "../queue/jobQueue.js";

const router = Router();

router.get("/summary", (req, res) => {
  res.json({
    requestId: req.requestId,
    http: metricsRegistry.getSummary(),
    cache: appCache.getMetrics(),
    queue: jobQueue.getStats(),
    timestamp: new Date().toISOString()
  });
});

router.get("/logs", (req, res) => {
  const limit = Number(req.query.limit) || 30;
  res.json({
    logs: getRecentLogs(limit)
  });
});

router.get("/prometheus", (req, res) => {
  res.setHeader("Content-Type", "text/plain; version=0.0.4");
  res.send(metricsRegistry.toPrometheusText());
});

export default router;