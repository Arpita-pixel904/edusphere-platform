import express from "express";
import cors from "cors";
import coursesRouter from "./routes/courses.js";
import enrollmentsRouter from "./routes/enrollments.js";
import assessmentsRouter from "./routes/assessments.js";
import aiRouter from "./routes/ai.js";
import aiEvalRouter from "./routes/aiEval.js";
import authRouter from "./routes/auth.js";
import performanceRouter from "./routes/performance.js";
import jobsRouter from "./routes/jobs.js";
import observabilityRouter from "./routes/observability.js";
import billingRouter from "./routes/billing.js";
import tenantsRouter from "./routes/tenants.js";
import {
  applySecurityHeaders,
  rateLimiter
} from "./middleware/securityMiddleware.js";
import { authenticateOptional } from "./middleware/authMiddleware.js";
import { correlationMiddleware, logEvent } from "./observability/logger.js";
import { metricsRegistry } from "./observability/metricsRegistry.js";
import { resolveTenantContext } from "./tenancy/tenantService.js";

export function createApp() {
  const app = express();

  app.use(correlationMiddleware);
  app.use(resolveTenantContext);

  app.use((req, res, next) => {
    const startNs = process.hrtime.bigint();
    const originalEnd = res.end;
    res.end = function (...args) {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      if (!res.headersSent) {
        res.setHeader("X-Response-Time", `${durationMs.toFixed(2)}ms`);
      }
      metricsRegistry.recordHttpRequest({
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs
      });
      logEvent("info", "http.request.completed", {
        requestId: req.requestId,
        tenantId: req.tenant?.id,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2))
      });
      return originalEnd.apply(this, args);
    };
    next();
  });

  app.use(applySecurityHeaders);
  app.use(rateLimiter({ windowMs: 60_000, maxRequests: 250 }));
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
      requestId: req.requestId,
      tenantId: req.tenant?.id,
      endpoints: [
        "/health",
        "/health/live",
        "/health/ready",
        "/api/auth",
        "/api/tenants",
        "/api/courses",
        "/api/enrollments",
        "/api/assessments",
        "/api/ai",
        "/api/ai/eval/run",
        "/api/billing/plans",
        "/api/performance/metrics",
        "/api/jobs",
        "/api/observability/summary"
      ]
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      service: "edusphere-backend",
      requestId: req.requestId,
      tenantId: req.tenant?.id,
      timestamp: new Date().toISOString()
    });
  });

  app.get("/health/live", (req, res) => {
    res.json({ status: "alive", uptimeSeconds: Math.round(process.uptime()) });
  });

  app.get("/health/ready", (req, res) => {
    res.json({
      status: "ready",
      persistenceMode: process.env.PERSISTENCE_MODE || "memory",
      timestamp: new Date().toISOString()
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/tenants", tenantsRouter);
  app.use("/api/courses", coursesRouter);
  app.use("/api/enrollments", enrollmentsRouter);
  app.use("/api/assessments", assessmentsRouter);
  app.use("/api/ai/eval", aiEvalRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/billing", billingRouter);
  app.use("/api/performance", performanceRouter);
  app.use("/api/jobs", jobsRouter);
  app.use("/api/observability", observabilityRouter);

  app.use((req, res) => {
    res.status(404).json({
      error: `Route ${req.method} ${req.path} not found`,
      requestId: req.requestId
    });
  });

  return app;
}