import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const course = await prisma.course.upsert({
    where: { slug: "distributed-systems-cloud-microservices" },
    update: {},
    create: {
      id: "course-101",
      slug: "distributed-systems-cloud-microservices",
      title: "Distributed Systems & Cloud Microservices",
      instructor: "Dr. Meera Kulkarni",
      category: "Backend Engineering",
      level: "Intermediate",
      description:
        "Master event-driven architectures, idempotent REST APIs, distributed caching, and resilient container orchestration.",
      lessons: {
        create: [
          {
            id: "les-1",
            title: "1. Idempotency & Fault-Tolerant API Design",
            duration: "18 min",
            orderIndex: 1,
            content:
              "Idempotent operations guarantee that repeating the same request yields the exact same server state. Using idempotency keys in payment and enrollment pipelines prevents duplicate mutations during network retries.",
            keyTakeaways: [
              "PUT and DELETE are naturally idempotent; POST requires explicit Idempotency-Key headers.",
              "Store processed keys in Redis with deterministic TTL windows.",
              "Combine exponential backoff with jitter on client retries."
            ],
            quiz: {
              create: [
                {
                  id: "q-101",
                  question: "Why do POST endpoints require an explicit Idempotency-Key header?",
                  options: [
                    "To compress JSON payloads automatically",
                    "To prevent duplicate side effects when clients retry timed-out requests",
                    "To bypass JWT token expiration"
                  ],
                  correctIndex: 1
                },
                {
                  id: "q-102",
                  question: "Which HTTP method is inherently idempotent by specification?",
                  options: ["POST", "PATCH", "PUT"],
                  correctIndex: 2
                }
              ]
            }
          }
        ]
      }
    }
  });

  await prisma.enrollment.upsert({
    where: {
      courseId_learnerName: {
        courseId: course.id,
        learnerName: "Arpita Gupta"
      }
    },
    update: {},
    create: {
      id: "enr-01",
      courseId: course.id,
      learnerId: "learner-arpita",
      learnerName: "Arpita Gupta",
      progress: 65,
      completedLessonIds: ["les-1"]
    }
  });

  console.log("EduSphere PostgreSQL database seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });