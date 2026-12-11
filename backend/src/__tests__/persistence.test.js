import test from "node:test";
import assert from "node:assert/strict";
import { resetStore } from "../store/memoryStore.js";
import { lmsRepository } from "../repositories/lmsRepository.js";
import { isPostgresEnabled } from "../db/prismaClient.js";

test.beforeEach(() => {
  process.env.PERSISTENCE_MODE = "memory";
  resetStore();
});

test("Persistence layer defaults to memory mode when PERSISTENCE_MODE is not postgres", () => {
  assert.equal(isPostgresEnabled(), false);
});

test("lmsRepository creates, queries, and filters courses cleanly", async () => {
  const created = await lmsRepository.createCourse({
    title: "PostgreSQL Indexing & Query Tuning",
    instructor: "Arpita Gupta",
    category: "Databases",
    level: "Advanced"
  });

  assert.ok(created.id);
  const fetched = await lmsRepository.getCourseById(created.id);
  assert.equal(fetched.title, "PostgreSQL Indexing & Query Tuning");

  const filtered = await lmsRepository.listCourses({ category: "Databases" });
  assert.equal(filtered.length, 1);
});

test("lmsRepository enforces unique learner enrollment per course", async () => {
  const first = await lmsRepository.enrollLearner({
    courseId: "course-102",
    learnerName: "Arpita Gupta"
  });
  assert.equal(first.deduplicated, false);

  const duplicate = await lmsRepository.enrollLearner({
    courseId: "course-102",
    learnerName: "Arpita Gupta"
  });
  assert.equal(duplicate.deduplicated, true);
  assert.equal(duplicate.enrollment.id, first.enrollment.id);
});