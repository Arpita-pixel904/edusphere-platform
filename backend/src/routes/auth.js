import { Router } from "express";
import crypto from "node:crypto";
import {
  hashPassword,
  verifyPassword,
  signJwt,
  userStore
} from "../security/authService.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", (req, res) => {
  const { name, email, password, role = "learner" } = req.body || {};
  if (!name || !email || !password || String(password).length < 8) {
    return res.status(400).json({
      error: "name, email, and password (min 8 chars) are required."
    });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  if (userStore.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: "Email is already registered." });
  }

  const safeRole = ["learner", "instructor"].includes(role) ? role : "learner";
  const user = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: String(name).trim(),
    email: normalizedEmail,
    role: safeRole,
    passwordHash: hashPassword(String(password))
  };

  userStore.users.push(user);
  const token = signJwt({ sub: user.id, email: user.email, name: user.name, role: user.role });

  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required." });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = userStore.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = signJwt({ sub: user.id, email: user.email, name: user.name, role: user.role });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.get("/admin/users", requireAuth, requireRole("admin"), (req, res) => {
  const sanitized = userStore.users.map(({ id, name, email, role }) => ({
    id,
    name,
    email,
    role
  }));
  res.json({ total: sanitized.length, users: sanitized });
});

export default router;