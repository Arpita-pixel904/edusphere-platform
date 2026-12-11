import { Router } from "express";
import { db, generateId } from "../store/memoryStore.js";
import {
  validateQuizSubmission,
  validateAssignmentPayload
} from "../validators/schemas.js";

const router = Router();

router.post("/quizzes/submit", (req, res) => {
  const errors = validateQuizSubmission(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const course = db.courses.find((c) => c.id === req.body.courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found." });
  }

  const lesson = course.lessons.find((l) => l.id === req.body.lessonId);
  if (!lesson) {
    return res.status(404).json({ error: "Lesson not found." });
  }

  let correctCount = 0;
  const breakdown = lesson.quiz.map((q) => {
    const selectedIndex = req.body.answers[q.id];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      selectedIndex: selectedIndex ?? null,
      correctIndex: q.correctIndex,
      isCorrect
    };
  });

  const totalQuestions = lesson.quiz.length;
  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;

  const attempt = {
    id: generateId("quiz"),
    courseId: course.id,
    lessonId: lesson.id,
    learnerName: req.body.learnerName || "Arpita Gupta",
    score: correctCount,
    totalQuestions,
    percentage,
    passed: percentage >= 60,
    breakdown,
    submittedAt: new Date().toISOString()
  };

  db.quizAttempts.push(attempt);
  return res.status(201).json({ attempt });
});

router.get("/submissions", (req, res) => {
  res.json({
    total: db.submissions.length,
    submissions: db.submissions
  });
});

router.post("/submissions", (req, res) => {
  const errors = validateAssignmentPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const course = db.courses.find((c) => c.id === req.body.courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found." });
  }

  const submission = {
    id: generateId("sub"),
    courseId: course.id,
    courseTitle: course.title,
    learnerName: req.body.learnerName.trim(),
    repoOrDocUrl: req.body.repoOrDocUrl.trim(),
    notes: req.body.notes?.trim() || "Submitted via EduSphere API.",
    status: "Submitted",
    score: null,
    submittedAt: new Date().toISOString()
  };

  db.submissions.unshift(submission);
  return res.status(201).json({ submission });
});

export default router;