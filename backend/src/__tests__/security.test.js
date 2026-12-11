import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetUsers } from "../security/authService.js";
import { clearRateLimitBuckets } from "../middleware/securityMiddleware.js";

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test.beforeEach(() => {
  resetUsers();
  clearRateLimitBuckets();
});

test("User registration, login, and /api/auth/me JWT verification work end-to-end", async () => {
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Riya Sharma",
      email: "riya@edusphere.io",
      password: "Password@123",
      role: "instructor"
    })
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.ok(regBody.token);
  assert.equal(regBody.user.role, "instructor");

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${regBody.token}` }
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.user.email, "riya@edusphere.io");
});

test("RBAC blocks learners from admin endpoints and allows admins", async () => {
  const learnerLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "arpita@edusphere.io",
      password: "Learner@123"
    })
  });
  const { token: learnerToken } = await learnerLogin.json();

  const forbiddenRes = await fetch(`${baseUrl}/api/auth/admin/users`, {
    headers: { Authorization: `Bearer ${learnerToken}` }
  });
  assert.equal(forbiddenRes.status, 403);

  const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@edusphere.io",
      password: "Admin@123"
    })
  });
  const { token: adminToken } = await adminLogin.json();

  const okRes = await fetch(`${baseUrl}/api/auth/admin/users`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(okRes.status, 200);
  const usersBody = await okRes.json();
  assert.ok(usersBody.total >= 3);
});

test("Security headers are attached on API responses", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
});