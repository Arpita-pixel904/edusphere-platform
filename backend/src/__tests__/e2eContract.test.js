import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { resetStore } from "../store/memoryStore.js";
import { resetUsers } from "../security/authService.js";
import { resetBillingStore, signBillingWebhook } from "../billing/billingService.js";
import { resetTenants } from "../tenancy/tenantService.js";
import { appCache } from "../cache/cacheService.js";
import { jobQueue } from "../queue/jobQueue.js";
import { metricsRegistry } from "../observability/metricsRegistry.js";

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
  resetUsers();
  resetBillingStore();
  resetTenants();
  appCache.clear();
  jobQueue.reset();
  metricsRegistry.reset();
});

test("E2E Lifecycle: Instructor publishes course -> Learner upgrades plan -> Enrolls -> Completes lesson -> Issues certificate", async () => {
  // 1. Instructor authenticates and creates a new course with a lesson
  const instLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "meera@edusphere.io", password: "Instructor@123" })
  });
  const { token: instToken } = await instLogin.json();

  const courseRes = await fetch(`${baseUrl}/api/courses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${instToken}`,
      "X-Tenant-Id": "tenant-apex"
    },
    body: JSON.stringify({
      title: "Zero-Downtime Microservice Deployments",
      instructor: "Dr. Meera Kulkarni",
      category: "DevOps",
      level: "Advanced",
      description: "Canary rollouts, readiness probes, and automated rollback pipelines."
    })
  });
  assert.equal(courseRes.status, 201);
  const { course } = await courseRes.json();

  const lessonRes = await fetch(`${baseUrl}/api/courses/${course.id}/lessons`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${instToken}`
    },
    body: JSON.stringify({
      title: "1. Canary Traffic Splitting & Health Checks",
      duration: "20 min",
      content: "Route 5% production traffic to canary pods and monitor p95 latency and 5xx error budgets.",
      keyTakeaways: ["Always verify /health/ready before shifting traffic."]
    })
  });
  assert.equal(lessonRes.status, 201);
  const { lesson } = await lessonRes.json();

  // 2. Learner upgrades to Pro plan via checkout + signed webhook
  const checkoutRes = await fetch(`${baseUrl}/api/billing/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      learnerId: "usr-learner-01",
      learnerName: "Arpita Gupta",
      planCode: "pro"
    })
  });
  const { invoice } = await checkoutRes.json();

  const webhookBody = JSON.stringify({
    eventId: "evt-e2e-pro-01",
    type: "invoice.paid",
    invoiceId: invoice.id
  });
  const webhookRes = await fetch(`${baseUrl}/api/billing/webhooks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Billing-Signature": signBillingWebhook(webhookBody)
    },
    body: webhookBody
  });
  assert.equal(webhookRes.status, 200);

  // 3. Learner enrolls in the new course and completes the lesson (100% progress)
  const enrollRes = await fetch(`${baseUrl}/api/enrollments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": "idem-e2e-enroll-01"
    },
    body: JSON.stringify({
      courseId: course.id,
      learnerId: "usr-learner-01",
      learnerName: "Arpita Gupta"
    })
  });
  assert.equal(enrollRes.status, 201);
  const { enrollment } = await enrollRes.json();

  const progressRes = await fetch(`${baseUrl}/api/enrollments/${enrollment.id}/progress`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lessonId: lesson.id })
  });
  assert.equal(progressRes.status, 200);
  const progressBody = await progressRes.json();
  assert.equal(progressBody.enrollment.progress, 100);
  assert.ok(progressBody.certificateJobId);

  // 4. Background worker drains welcome notification + certificate generation jobs
  const drainRes = await fetch(`${baseUrl}/api/jobs/drain`, { method: "POST" });
  const drainBody = await drainRes.json();
  assert.equal(drainBody.processedCount, 2);
  const certJob = drainBody.jobs.find((j) => j.type === "certificate.generate");
  assert.ok(certJob.result.certificateCode.startsWith("CERT-"));
});

test("Concurrency Verification: 15 parallel enrollment requests deduplicate safely to 1 enrollment", async () => {
  const requests = Array.from({ length: 15 }, (_, idx) =>
    fetch(`${baseUrl}/api/enrollments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": `burst-key-${idx}`
      },
      body: JSON.stringify({
        courseId: "course-102",
        learnerName: "Concurrent Learner"
      })
    })
  );

  const responses = await Promise.all(requests);
  for (const res of responses) {
    assert.ok(res.status === 200 || res.status === 201);
  }

  const listRes = await fetch(`${baseUrl}/api/enrollments`);
  const listBody = await listRes.json();
  const matching = listBody.enrollments.filter(
    (e) => e.courseId === "course-102" && e.learnerName === "Concurrent Learner"
  );
  assert.equal(matching.length, 1);
});

test("API Contract Invariants: Root discovery and health probes expose required schema fields", async () => {
  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);
  const rootJson = await rootRes.json();
  assert.equal(rootJson.service, "EduSphere LMS Backend API");
  assert.ok(Array.isArray(rootJson.endpoints));
  assert.ok(rootJson.requestId);
  assert.ok(rootJson.tenantId);

  const readyRes = await fetch(`${baseUrl}/health/ready`);
  assert.equal(readyRes.status, 200);
  const readyJson = await readyRes.json();
  assert.equal(readyJson.status, "ready");
});