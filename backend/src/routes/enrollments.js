import { Router } from "express";
import { db, generateId } from "../store/memoryStore.js";
import { validateEnrollmentPayload } from "../validators/schemas.js";
import { jobQueue } from "../queue/jobQueue.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    total: db.enrollments.length,
    enrollments: db.enrollments
  });
});

router.post("/", (req, res) => {
  const idemKey = req.header("Idempotency-Key");
  if (idemKey && db.idempotencyKeys.has(idemKey)) {
    return res.status(200).json(db.idempotencyKeys.get(idemKey));
  }

  const errors = validateEnrollmentPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const course = db.courses.find((c) => c.id === req.body.courseId);
  if (!course) {
    return res.status(404).json({ error: "Target course does not exist." });
  }

  const existing = db.enrollments.find(
    (e) =>
      e.courseId === req.body.courseId &&
      e.learnerName.toLowerCase() === req.body.learnerName.trim().toLowerCase()
  );

  if (existing) {
    const payload = { enrollment: existing, deduplicated: true };
    if (idemKey) db.idempotencyKeys.set(idemKey, payload);
    return res.status(200).json(payload);
  }

  const enrollment = {
    id: generateId("enr"),
    courseId: course.id,
    learnerId: req.body.learnerId || generateId("learner"),
    learnerName: req.body.learnerName.trim(),
    progress: 0,
    completedLessonIds: [],
    enrolledAt: new Date().toISOString()
  };

  db.enrollments.push(enrollment);
  const queuedJob = jobQueue.enqueue("enrollment.welcome_notification", {
    enrollmentId: enrollment.id,
    courseId: course.id,
    learnerName: enrollment.learnerName
  });

  const responseBody = { enrollment, deduplicated: false, jobId: queuedJob.id };
  if (idemKey) db.idempotencyKeys.set(idemKey, responseBody);

  return res.status(201).json(responseBody);
});

router.patch("/:enrollmentId/progress", (req, res) => {
  const enrollment = db.enrollments.find((e) => e.id === req.params.enrollmentId);
  if (!enrollment) {
    return res.status(404).json({ error: "Enrollment not found." });
  }

  const { lessonId } = req.body || {};
  if (lessonId && !enrollment.completedLessonIds.includes(lessonId)) {
    enrollment.completedLessonIds.push(lessonId);
  }

  const course = db.courses.find((c) => c.id === enrollment.courseId);
  const totalLessons = Math.max(course?.lessons.length || 1, 1);
  enrollment.progress = Math.min(
    100,
    Math.round((enrollment.completedLessonIds.length / totalLessons) * 100)
  );

  let certificateJobId = null;
  if (enrollment.progress === 100) {
    const certJob = jobQueue.enqueue("certificate.generate", {
      enrollmentId: enrollment.id,
      courseId: enrollment.courseId,
      learnerName: enrollment.learnerName
    });
    certificateJobId = certJob.id;
  }

  return res.json({ enrollment, certificateJobId });
});

export default router;