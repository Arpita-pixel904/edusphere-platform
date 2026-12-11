import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { metricsRegistry } from "../observability/metricsRegistry.js";
import { clearLogs } from "../observability/logger.js";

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
  metricsRegistry.reset();
  clearLogs();
});

test("Correlation middleware propagates or generates X-Request-Id headers", async () => {
  const customId = "trace-edusphere-999";
  const res = await fetch(`${baseUrl}/health/ready`, {
    headers: { "X-Request-Id": customId }
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-request-id"), customId);
});

test("Observability summary, audit logs, and Prometheus metrics expose telemetry", async () => {
  await fetch(`${baseUrl}/api/courses`);
  await fetch(`${baseUrl}/non-existent-endpoint`);

  const summaryRes = await fetch(`${baseUrl}/api/observability/summary`);
  assert.equal(summaryRes.status, 200);
  const summary = await summaryRes.json();
  assert.equal(summary.http.totalRequests, 2);
  assert.equal(summary.http.statusBuckets["2xx"], 1);
  assert.equal(summary.http.statusBuckets["4xx"], 1);

  const promRes = await fetch(`${baseUrl}/api/observability/prometheus`);
  assert.equal(promRes.status, 200);
  const promText = await promRes.text();
  assert.ok(promText.includes("edusphere_http_requests_total"));
});