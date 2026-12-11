import { Router } from "express";
import { appCache } from "../cache/cacheService.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/metrics", (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    cache: appCache.getMetrics(),
    process: {
      uptimeSeconds: Math.round(process.uptime()),
      rssMb: Number((mem.rss / (1024 * 1024)).toFixed(2)),
      heapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2))
    },
    timestamp: new Date().toISOString()
  });
});

router.post("/cache/flush", requireAuth, requireRole("admin"), (req, res) => {
  appCache.clear();
  res.json({
    flushed: true,
    cache: appCache.getMetrics()
  });
});

export default router;