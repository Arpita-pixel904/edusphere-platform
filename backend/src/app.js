import express from "express";
import cors from "cors";
import coursesRouter from "./routes/courses.js";
import enrollmentsRouter from "./routes/enrollments.js";
import assessmentsRouter from "./routes/assessments.js";
import aiRouter from "./routes/ai.js";
import authRouter from "./routes/auth.js";
import performanceRouter from "./routes/performance.js";
import jobsRouter from "./routes/jobs.js";
import {
  applySecurityHeaders,
  rateLimiter
} from "./middleware/securityMiddleware.js";
import { authenticateOptional } from "./middleware/authMiddleware.js";

export function createApp() {
  const app = express();

  app.use((req, res, next) => {
    const startNs = process.hrtime.bigint();
    const originalEnd = res.end;
    res.end = function (...args) {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      if (!res.headersSent) {
        res.setHeader("X-Response-Time", `${durationMs.toFixed(2)}ms`);
      }
      return originalEnd.apply(this, args);
    };
    next();
  });

  app.use(applySecurityHeaders);
  app.use(rateLimiter({ windowMs: 60_000, maxRequests: 200 }));
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*"
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(authenticateOptional);

  app.get("/", (req, res) => {
    res.json({
      service: "EduSphere LMS Backend API",
      status: "running",
      endpoints: [
        "/health",
        "/api/auth",
        "/api/courses",
        "/api/enrollments",
        "/api/assessments",
        "/api/ai",
        "/api/performance/metrics",
        "/api/jobs"
      ]
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      service: "edusphere-backend",
      timestamp: new Date().toISOString()
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/courses", coursesRouter);
  app.use("/api/enrollments", enrollmentsRouter);
  app.use("/api/assessments", assessmentsRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/performance", performanceRouter);
  app.use("/api/jobs", jobsRouter);

  app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
  });

  return app;
}