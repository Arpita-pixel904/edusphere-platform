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

## Project Structure

```text
edusphere-platform/
├── frontend/               # Next.js 14 App Router + TypeScript + Tailwind CSS
│   ├── src/app/            # Application layout, global styles, and entry workspace
│   ├── src/components/     # Learner, Instructor, Admin, Navbar, and AI Copilot UI
│   ├── src/lib/            # Seed catalog data and grounded AI assistant engine
│   ├── src/types/          # TypeScript interfaces for LMS entities
│   └── src/__tests__/      # Automated frontend unit tests
├── backend/                # Express.js REST API & AI Orchestration Service
│   ├── src/routes/         # Courses, enrollments, assessments, and AI routes
│   ├── src/services/       # Grounded AI orchestration and guardrail logic
│   ├── src/validators/     # Request payload schema validation
│   ├── src/store/          # Seeded in-memory store & idempotency registry
│   └── src/__tests__/      # Automated HTTP API integration tests
├── docs/                   # Per-assessment architecture & delivery notes
└── README.md               # Project overview and progressive assessment log