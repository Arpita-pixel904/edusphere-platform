import { db, generateId } from "../store/memoryStore.js";
import { getPrismaClient, isPostgresEnabled } from "../db/prismaClient.js";

function toSlug(text) {
  return `${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
}

export const lmsRepository = {
  async listCourses({ search = "", category = "" } = {}) {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      const courses = await prisma.course.findMany({
        where: {
          AND: [
            search
              ? {
                  OR: [
                    { title: { contains: search, mode: "insensitive" } },
                    { description: { contains: search, mode: "insensitive" } },
                    { instructor: { contains: search, mode: "insensitive" } }
                  ]
                }
              : {},
            category
              ? { category: { equals: category, mode: "insensitive" } }
              : {}
          ]
        },
        include: {
          lessons: {
            include: { quiz: true },
            orderBy: { orderIndex: "asc" }
          }
        },
        orderBy: { createdAt: "desc" }
      });
      return courses;
    }

    const q = search.toLowerCase().trim();
    const cat = category.toLowerCase().trim();
    return db.courses.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      const matchesCategory = !cat || c.category.toLowerCase() === cat;
      return matchesSearch && matchesCategory;
    });
  },

  async getCourseById(courseId) {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      return prisma.course.findUnique({
        where: { id: courseId },
        include: {
          lessons: {
            include: { quiz: true },
            orderBy: { orderIndex: "asc" }
          }
        }
      });
    }
    return db.courses.find((c) => c.id === courseId) || null;
  },

  async createCourse(data) {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      return prisma.course.create({
        data: {
          slug: toSlug(data.title),
          title: data.title.trim(),
          instructor: data.instructor.trim(),
          category: data.category.trim(),
          level: data.level || "Intermediate",
          description: data.description?.trim() || "Instructor-authored LMS module."
        },
        include: { lessons: true }
      });
    }

    const newCourse = {
      id: generateId("course"),
      title: data.title.trim(),
      instructor: data.instructor.trim(),
      category: data.category.trim(),
      level: data.level || "Intermediate",
      description: data.description?.trim() || "Instructor-authored LMS module.",
      lessons: Array.isArray(data.lessons) ? data.lessons : []
    };
    db.courses.unshift(newCourse);
    return newCourse;
  },

  async listEnrollments() {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      return prisma.enrollment.findMany({ orderBy: { enrolledAt: "desc" } });
    }
    return db.enrollments;
  },

  async enrollLearner({ courseId, learnerName, learnerId }) {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      const existing = await prisma.enrollment.findUnique({
        where: {
          courseId_learnerName: {
            courseId,
            learnerName: learnerName.trim()
          }
        }
      });
      if (existing) {
        return { enrollment: existing, deduplicated: true };
      }
      const enrollment = await prisma.enrollment.create({
        data: {
          courseId,
          learnerId: learnerId || generateId("learner"),
          learnerName: learnerName.trim(),
          progress: 0,
          completedLessonIds: []
        }
      });
      return { enrollment, deduplicated: false };
    }

    const existing = db.enrollments.find(
      (e) =>
        e.courseId === courseId &&
        e.learnerName.toLowerCase() === learnerName.trim().toLowerCase()
    );
    if (existing) {
      return { enrollment: existing, deduplicated: true };
    }

    const enrollment = {
      id: generateId("enr"),
      courseId,
      learnerId: learnerId || generateId("learner"),
      learnerName: learnerName.trim(),
      progress: 0,
      completedLessonIds: [],
      enrolledAt: new Date().toISOString()
    };
    db.enrollments.push(enrollment);
    return { enrollment, deduplicated: false };
  },

  async createSubmission({ courseId, courseTitle, learnerName, repoOrDocUrl, notes }) {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      const created = await prisma.assignmentSubmission.create({
        data: {
          courseId,
          learnerName: learnerName.trim(),
          repoOrDocUrl: repoOrDocUrl.trim(),
          notes: notes?.trim() || "Submitted via EduSphere API."
        }
      });
      return { ...created, courseTitle };
    }

    const submission = {
      id: generateId("sub"),
      courseId,
      courseTitle,
      learnerName: learnerName.trim(),
      repoOrDocUrl: repoOrDocUrl.trim(),
      notes: notes?.trim() || "Submitted via EduSphere API.",
      status: "Submitted",
      score: null,
      submittedAt: new Date().toISOString()
    };
    db.submissions.unshift(submission);
    return submission;
  },

  async listSubmissions() {
    if (isPostgresEnabled()) {
      const prisma = getPrismaClient();
      return prisma.assignmentSubmission.findMany({
        orderBy: { submittedAt: "desc" }
      });
    }
    return db.submissions;
  }
};