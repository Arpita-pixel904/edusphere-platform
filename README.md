# EduSphere — Learning Management, Course Authoring & Assessment Platform

EduSphere is a full-stack Learning Management System (LMS) and AI-assisted study platform designed for course authoring, learner progression, formative assessments, assignment submissions, and enterprise analytics.

## Completed Assessments

- **Assessment 01 — LMS Learner & Author Frontend + AI Contextual Assistant**
  - Next.js App Router + TypeScript + Tailwind CSS frontend (`frontend/`)
  - Multi-role workspaces: Learner Dashboard & Catalog, Lesson Player, Quiz Engine, Assignment Submissions, Instructor Course Builder, and Admin Reporting
  - Contextual AI Study Copilot with progressive streaming responses, verified lesson citations, user feedback controls, and safe fallback mode

## Project Structure

```text
edusphere-platform/
├── frontend/               # Next.js 14 App Router + TypeScript + Tailwind CSS
│   ├── src/app/            # Application layout, global styles, and entry workspace
│   ├── src/components/     # Learner, Instructor, Admin, Navbar, and AI Copilot UI
│   ├── src/lib/            # Seed catalog data and grounded AI assistant engine
│   ├── src/types/          # TypeScript interfaces for LMS entities
│   └── src/__tests__/      # Automated frontend unit tests
├── docs/                   # Per-assessment architecture & delivery notes
└── README.md               # Project overview and progressive assessment log