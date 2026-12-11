import crypto from "node:crypto";

const recentLogs = [];
const MAX_BUFFER_LOGS = 200;

export function logEvent(level, event, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: "edusphere-backend",
    event,
    ...meta
  };

  recentLogs.push(entry);
  if (recentLogs.length > MAX_BUFFER_LOGS) {
    recentLogs.shift();
  }

  if (process.env.NODE_ENV !== "test" && process.env.SILENT_LOGS !== "true") {
    console.log(JSON.stringify(entry));
  }
  return entry;
}

export function getRecentLogs(limit = 50) {
  return recentLogs.slice(-Math.max(1, Math.min(limit, MAX_BUFFER_LOGS)));
}

export function clearLogs() {
  recentLogs.length = 0;
}

export function correlationMiddleware(req, res, next) {
  const incomingId = req.header("X-Request-Id");
  const requestId = incomingId && incomingId.trim() ? incomingId.trim() : `req-${crypto.randomUUID().slice(0, 12)}`;
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
}