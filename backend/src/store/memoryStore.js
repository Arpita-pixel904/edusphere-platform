import crypto from "node:crypto";

const initialCourses = [
  {
    id: "course-101",
    title: "Distributed Systems & Cloud Microservices",
    instructor: "Dr. Meera Kulkarni",
    category: "Backend Engineering",
    level: "Intermediate",
    description:
      "Master event-driven architectures, idempotent REST APIs, distributed caching, and resilient container orchestration.",
    lessons: [
      {
        id: "les-1",
        title: "1. Idempotency & Fault-Tolerant API Design",
        duration: "18 min",
        content:
          "Idempotent operations guarantee that repeating the same request yields the exact same server state. Using idempotency keys in payment and enrollment pipelines prevents duplicate mutations during network retries.",
        keyTakeaways: [
          "PUT and DELETE are naturally idempotent; POST requires explicit Idempotency-Key headers.",
          "Store processed keys in Redis with deterministic TTL windows.",
          "Combine exponential backoff with jitter on client retries."
        ],
        quiz: [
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
      },
      {
        id: "les-2",
        title: "2. Event-Driven Queues & Outbox Pattern",
        duration: "24 min",
        content:
          "The Transactional Outbox pattern ensures database writes and domain events are published atomically without dual-write inconsistencies.",
        keyTakeaways: [
          "Write domain entity and outbox event in a single ACID transaction.",
          "Use a dedicated relay worker to publish pending events to Kafka or RabbitMQ."
        ],
        quiz: [
          {
            id: "q-103",
            question: "What problem does the Transactional Outbox pattern solve?",
            options: [
              "CSS bundle bloat",
              "Dual-write inconsistency between database commits and message brokers",
              "SQL injection attacks"
            ],
            correctIndex: 1
          }
        ]
      }
    ]
  },
  {
    id: "course-102",
    title: "Applied AI Engineering & RAG Pipelines",
    instructor: "Prof. Aarav Deshmukh",
    category: "Artificial Intelligence",
    level: "Advanced",
    description:
      "Build grounded retrieval-augmented generation workflows with semantic chunking, citation verification, and guardrail policies.",
    lessons: [
      {
        id: "les-201",
        title: "1. Grounded Citation & Hallucination Guardrails",
        duration: "22 min",
        content:
          "Grounding LLM outputs strictly in retrieved lesson chunks reduces fabrication and provides verifiable citations to learners.",
        keyTakeaways: [
          "Attach source metadata (lesson ID, title, snippet) to every vector chunk.",
          "Enforce fallback responses when similarity scores drop below threshold."
        ],
        quiz: [
          {
            id: "q-201",
            question: "How does a RAG pipeline reduce model hallucinations?",
            options: [
              "By increasing temperature to 1.8",
              "By conditioning responses on verified retrieved context chunks",
              "By disabling system prompts"
            ],
            correctIndex: 1
          }
        ]
      }
    ]
  }
];

export const db = {
  courses: structuredClone(initialCourses),
  enrollments: [
    {
      id: "enr-01",
      courseId: "course-101",
      learnerId: "learner-arpita",
      learnerName: "Arpita Gupta",
      progress: 65,
      completedLessonIds: ["les-1"],
      enrolledAt: "2026-12-10T10:00:00.000Z"
    }
  ],
  quizAttempts: [],
  submissions: [
    {
      id: "sub-01",
      courseId: "course-101",
      learnerName: "Arpita Gupta",
      repoOrDocUrl: "https://github.com/Arpita-pixel904/idempotent-order-service",
      notes: "Implemented Redis-backed Idempotency-Key middleware with unit tests.",
      status: "Graded",
      score: 94,
      submittedAt: "2026-12-10T18:30:00.000Z"
    }
  ],
  aiInteractions: [],
  idempotencyKeys: new Map()
};

export function generateId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function resetStore() {
  db.courses = structuredClone(initialCourses);
  db.enrollments = [
    {
      id: "enr-01",
      courseId: "course-101",
      learnerId: "learner-arpita",
      learnerName: "Arpita Gupta",
      progress: 65,
      completedLessonIds: ["les-1"],
      enrolledAt: "2026-12-10T10:00:00.000Z"
    }
  ];
  db.quizAttempts = [];
  db.submissions = [];
  db.aiInteractions = [];
  db.idempotencyKeys.clear();
}