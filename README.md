# EduSphere — Learning Management, Course Authoring & Assessment Platform

EduSphere is a full-stack Learning Management System (LMS) and AI-assisted study platform designed for course authoring, learner progression, formative assessments, assignment submissions, and enterprise analytics.

## Completed Assessments

- **Assessment 01 — LMS Learner & Author Frontend + AI Contextual Assistant**
  - Next.js 14 App Router + TypeScript + Tailwind CSS frontend (`frontend/`)
  - Multi-role workspaces: Learner Portal, Instructor Course Builder, and Admin Reporting Analytics
  - Contextual AI Study Copilot with progressive streaming responses, verified lesson citations, feedback controls, and safe fallback mode

- **Assessment 02 — LMS Backend APIs & AI Orchestration**
  - Modular Node.js + Express.js REST API (`backend/`) using ES Modules
  - Course, lesson, idempotent enrollment, quiz auto-grading, and assignment submission endpoints
  - Grounded AI Orchestration service with citation synthesis, prompt-injection guardrails, safe fallback handling, and feedback audit endpoints

- **Assessment 03 — Database Design & Persistence Layer**
  - PostgreSQL relational schema via Prisma ORM (`backend/prisma/schema.prisma`) covering courses, lessons, quizzes, enrollments, attempts, submissions, and AI audit logs
  - Idempotent upsert seeding script (`backend/prisma/seed.js`)
  - Dual-mode `lmsRepository` abstraction supporting PostgreSQL in production and deterministic in-memory persistence in automated test suites

## Project Structure

```text
edusphere-platform/
├── frontend/               # Next.js 14 App Router + TypeScript + Tailwind CSS
├── backend/                # Express.js REST API, Prisma ORM & AI Orchestration
│   ├── prisma/             # PostgreSQL schema & idempotent seed script
│   ├── src/db/             # Prisma client lifecycle & persistence mode selector
│   ├── src/repositories/   # Dual-mode PostgreSQL / memory data access layer
│   ├── src/routes/         # Courses, enrollments, assessments, and AI routes
│   ├── src/services/       # Grounded AI orchestration and guardrail logic
│   ├── src/validators/     # Request payload schema validation
│   └── src/__tests__/      # API & persistence layer integration tests
├── docs/                   # Per-assessment architecture & delivery notes
└── README.md               # Project overview and progressive assessment log