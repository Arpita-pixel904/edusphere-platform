import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetStore } from "../store/memoryStore.js";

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
  resetStore();
});

test("POST /api/ai/eval/run executes all citation grounding, fallback, and guardrail benchmarks", async () => {
  const res = await fetch(`${baseUrl}/api/ai/eval/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" }
  });
  assert.equal(res.status, 200);
  const body = await res.json();

  assert.equal(body.report.totalCases, 5);
  assert.equal(body.report.failedCases, 0);
  assert.equal(body.report.passRatePercent, 100);
});

test("GET /api/ai/eval/benchmarks lists configured evaluation scenarios", async () => {
  const res = await fetch(`${baseUrl}/api/ai/eval/benchmarks`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.total >= 5);
});