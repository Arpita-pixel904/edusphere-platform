import { verifyJwt } from "../security/authService.js";

export function authenticateOptional(req, res, next) {
  const authHeader = req.header("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const claims = verifyJwt(token);
    if (claims) {
      req.user = claims;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  const authHeader = req.header("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required. Provide Bearer token." });
  }

  const token = authHeader.slice(7).trim();
  const claims = verifyJwt(token);
  if (!claims) {
    return res.status(401).json({ error: "Invalid or expired access token." });
  }

  req.user = claims;
  return next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(" or ")}.`
      });
    }
    return next();
  };
}