import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetTenants } from "../tenancy/tenantService.js";

let server;
let baseUrl;

test.before(async () => {
  process.env.SILENT_LOGS = "true";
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
  resetTenants();
});

test("X-Tenant-Id header resolves organization context on requests", async () => {
  const res = await fetch(`${baseUrl}/api/tenants`, {
    headers: { "X-Tenant-Id": "tenant-apex" }
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-tenant-id"), "tenant-apex");
  const body = await res.json();
  assert.equal(body.activeTenantId, "tenant-apex");
});

test("Admin can provision new tenant and toggle per-tenant feature flags", async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@edusphere.io",
      password: "Admin@123"
    })
  });
  const { token } = await loginRes.json();

  const createRes = await fetch(`${baseUrl}/api/tenants`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      name: "Pune Tech Institute",
      slug: "pune-tech",
      plan: "enterprise",
      maxSeats: 100
    })
  });
  assert.equal(createRes.status, 201);
  const { tenant } = await createRes.json();

  const flagRes = await fetch(`${baseUrl}/api/tenants/${tenant.id}/flags`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      flags: { strictSsoOnly: true, aiCopilotEnabled: false }
    })
  });
  assert.equal(flagRes.status, 200);
  const flagBody = await flagRes.json();
  assert.equal(flagBody.tenant.flags.strictSsoOnly, true);
  assert.equal(flagBody.tenant.flags.aiCopilotEnabled, false);
});