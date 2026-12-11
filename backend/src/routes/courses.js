import { Router } from "express";
import { db, generateId } from "../store/memoryStore.js";
import { validateCoursePayload } from "../validators/schemas.js";
import { appCache } from "../cache/cacheService.js";

const router = Router();

router.get("/", (req, res) => {
  const { search = "", category = "" } = req.query;
  const q = String(search).toLowerCase().trim();
  const cat = String(category).toLowerCase().trim();
  const cacheKey = `courses:list:${q}:${cat}`;

  const cached = appCache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  const filtered = db.courses.filter((c) => {
    const matchesSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q);
    const matchesCategory = !cat || c.category.toLowerCase() === cat;
    return matchesSearch && matchesCategory;
  });

  const payload = {
    total: filtered.length,
    courses: filtered
  };

  appCache.set(cacheKey, payload);
  res.setHeader("X-Cache", "MISS");
  return res.json(payload);
});

router.get("/:courseId", (req, res) => {
  const cacheKey = `courses:item:${req.params.courseId}`;
  const cached = appCache.get(cacheKey);
  if (cached) {
    res.setHeader("X-Cache", "HIT");
    return res.json(cached);
  }

  const course = db.courses.find((c) => c.id === req.params.courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  const payload = { course };
  appCache.set(cacheKey, payload);
  res.setHeader("X-Cache", "MISS");
  return res.json(payload);
});

router.post("/", (req, res) => {
  const errors = validateCoursePayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const newCourse = {
    id: generateId("course"),
    title: req.body.title.trim(),
    instructor: req.body.instructor.trim(),
    category: req.body.category.trim(),
    level: req.body.level || "Intermediate",
    description: req.body.description?.trim() || "Instructor-authored LMS module.",
    lessons: Array.isArray(req.body.lessons) ? req.body.lessons : []
  };

  db.courses.unshift(newCourse);
  appCache.invalidatePrefix("courses:");
  return res.status(201).json({ course: newCourse });
});

router.post("/:courseId/lessons", (req, res) => {
  const course = db.courses.find((c) => c.id === req.params.courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }
  if (!req.body?.title || !req.body?.content) {
    return res.status(400).json({ error: "Lesson title and content are required." });
  }

  const newLesson = {
    id: generateId("les"),
    title: req.body.title.trim(),
    duration: req.body.duration || "15 min",
    content: req.body.content.trim(),
    keyTakeaways: Array.isArray(req.body.keyTakeaways)
      ? req.body.keyTakeaways
      : ["Review module documentation and verify examples."],
    quiz: Array.isArray(req.body.quiz) ? req.body.quiz : []
  };

  course.lessons.push(newLesson);
  appCache.invalidatePrefix("courses:");
  return res.status(201).json({ lesson: newLesson, courseId: course.id });
});

export default router;