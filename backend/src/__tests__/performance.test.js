import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetStore } from "../store/memoryStore.js";
import { appCache } from "../cache/cacheService.js";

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
  resetStore();
  appCache.clear();
});

test("Cache-aside serves MISS on first GET /api/courses, HIT on second, and invalidates on POST", async () => {
  const first = await fetch(`${baseUrl}/api/courses`);
  assert.equal(first.status, 200);
  assert.equal(first.headers.get("x-cache"), "MISS");
  assert.ok(first.headers.get("x-response-time"));

  const second = await fetch(`${baseUrl}/api/courses`);
  assert.equal(second.status, 200);
  assert.equal(second.headers.get("x-cache"), "HIT");

  const createRes = await fetch(`${baseUrl}/api/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "High-Throughput Caching Systems",
      instructor: "Arpita Gupta",
      category: "Performance",
      level: "Advanced"
    })
  });
  assert.equal(createRes.status, 201);

  const afterMutation = await fetch(`${baseUrl}/api/courses`);
  assert.equal(afterMutation.headers.get("x-cache"), "MISS");
});

test("GET /api/performance/metrics reports cache hit-rate and memory usage", async () => {
  await fetch(`${baseUrl}/api/courses`);
  await fetch(`${baseUrl}/api/courses`);

  const metricsRes = await fetch(`${baseUrl}/api/performance/metrics`);
  assert.equal(metricsRes.status, 200);
  const body = await metricsRes.json();

  assert.equal(body.cache.hits, 1);
  assert.equal(body.cache.misses, 1);
  assert.equal(body.cache.hitRatePercent, 50);
  assert.ok(body.process.rssMb > 0);
});