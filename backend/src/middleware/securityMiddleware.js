const requestBuckets = new Map();

export function applySecurityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  next();
}

export function rateLimiter({ windowMs = 60_000, maxRequests = 120 } = {}) {
  return (req, res, next) => {
    const key = req.ip || "local";
    const now = Date.now();
    const entry = requestBuckets.get(key);

    if (!entry || now > entry.resetAt) {
      requestBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      return res.status(429).json({
        error: "Too many requests. Please retry after rate-limit window resets."
      });
    }

    entry.count += 1;
    return next();
  };
}

export function clearRateLimitBuckets() {
  requestBuckets.clear();
}