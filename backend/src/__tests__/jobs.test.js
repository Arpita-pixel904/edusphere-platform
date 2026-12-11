import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetStore } from "../store/memoryStore.js";
import { jobQueue } from "../queue/jobQueue.js";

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
  jobQueue.reset();
});

test("Enrollment enqueues welcome notification job and worker drains it cleanly", async () => {
  const enrollRes = await fetch(`${baseUrl}/api/enrollments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      courseId: "course-102",
      learnerName: "Arpita Gupta"
    })
  });
  assert.equal(enrollRes.status, 201);
  const enrollBody = await enrollRes.json();
  assert.ok(enrollBody.jobId);

  const drainRes = await fetch(`${baseUrl}/api/jobs/drain`, { method: "POST" });
  assert.equal(drainRes.status, 200);
  const drainBody = await drainRes.json();
  assert.equal(drainBody.processedCount, 1);
  assert.equal(drainBody.jobs[0].status, "completed");
  assert.equal(drainBody.jobs[0].result.delivered, true);
});

test("Unknown job types move to dead-letter queue cleanly", async () => {
  const enqueueRes = await fetch(`${baseUrl}/api/jobs/enqueue`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "nonexistent.worker_task",
      payload: { test: true }
    })
  });
  assert.equal(enqueueRes.status, 202);

  const drainRes = await fetch(`${baseUrl}/api/jobs/drain`, { method: "POST" });
  const drainBody = await drainRes.json();
  assert.equal(drainBody.stats.deadLetter, 1);
});