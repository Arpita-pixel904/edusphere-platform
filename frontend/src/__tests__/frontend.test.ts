import test from "node:test";
import assert from "node:assert/strict";
import { initialCourses } from "../lib/mockData.ts";
import { buildContextualAiReply } from "../lib/aiAssistant.ts";
import { checkBackendHealth } from "../lib/apiClient.ts";

test("LMS catalog loads courses and lessons properly", () => {
  assert.ok(initialCourses.length >= 2);
  assert.ok(initialCourses[0].lessons.length >= 1);
});

test("Contextual AI assistant returns grounded citations for active lesson", () => {
  const course = initialCourses[0];
  const lesson = course.lessons[0];
  const reply = buildContextualAiReply("How do idempotency keys help?", course, lesson, false);

  assert.equal(reply.fallbackUsed, false);
  assert.ok(reply.fullText.includes(lesson.title));
  assert.ok(reply.citations.length >= 1);
});

test("Contextual AI assistant activates safe fallback when outage simulated", () => {
  const course = initialCourses[0];
  const lesson = course.lessons[0];
  const reply = buildContextualAiReply("Explain idempotency", course, lesson, true);

  assert.equal(reply.fallbackUsed, true);
  assert.ok(reply.fullText.includes("Safe Fallback Mode"));
});

test("API client gracefully handles offline backend during unit test runs", async () => {
  const healthy = await checkBackendHealth();
  assert.equal(typeof healthy, "boolean");
});