# EduSphere — Learning Management, Course Authoring & Assessment Platform

EduSphere is a full-stack Learning Management System (LMS) and AI-assisted study platform designed for course authoring, learner progression, formative assessments, assignment submissions, and enterprise analytics.

## Completed Assessments (01–15)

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

- **Assessment 04 — Authentication, RBAC & Security Controls**
  - Salted `scrypt` password hashing and HS256 JWT authentication (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`)
  - Role-Based Access Control (`learner`, `instructor`, `admin`) middleware protecting administrative endpoints
  - HTTP security headers (`nosniff`, `DENY`, `Permissions-Policy`) and sliding-window IP rate limiting

- **Assessment 05 — Live Frontend–Backend Integration & Auth Session Hydration**
  - Typed `apiClient` (`frontend/src/lib/apiClient.ts`) connecting Next.js UI workflows to live Express APIs with seamless offline fallback
  - Real-time API connection indicator and role-based JWT session switching in the navigation bar
  - End-to-end persistence for course publishing, assignment deliverables, and AI Copilot Q&A + feedback telemetry

- **Assessment 06 — Caching Layer, Rate-Limit Telemetry & Performance Optimization**
  - TTL cache-aside service (`backend/src/cache/cacheService.js`) with prefix invalidation on mutations and `X-Cache` response headers
  - High-resolution `X-Response-Time` latency tracking and `GET /api/performance/metrics` telemetry endpoint

- **Assessment 07 — Asynchronous Job Queues, Workers & Event Workflows**
  - Background `AsyncJobQueue` (`backend/src/queue/jobQueue.js`) with retry policies, dead-letter queue isolation, and domain handlers
  - Automatic job enqueueing on learner enrollments and 100% course completion certificate issuance (`/api/jobs`)

- **Assessment 08 — Observability, Structured Logging & Distributed Tracing**
  - Correlation ID (`X-Request-Id`) propagation and structured JSON audit logging (`backend/src/observability/logger.js`)
  - HTTP latency (`avg`, `p95`), status-bucket telemetry, Prometheus metrics (`/api/observability/prometheus`), and `/health/live` + `/health/ready` probes

- **Assessment 09 — AI Evaluation Harness, Citation Scorer & Guardrail Regression**
  - Automated AI benchmark suite (`backend/src/ai/evalHarness.js`) validating keyword recall, source citation faithfulness, prompt-injection defense, and offline fallback reliability (`/api/ai/eval/run`)

- **Assessment 10 — Enterprise Billing, Subscriptions & Webhook Reconciliation**
  - Subscription tiers (`free`, `pro`, `enterprise`), invoice checkout (`/api/billing/checkout`), and HMAC-SHA256 verified idempotent webhook reconciliation (`/api/billing/webhooks`)

- **Assessment 11 — Multi-Tenant Organizations, Cohort Governance & Feature Flags**
  - Tenant context middleware (`X-Tenant-Id`) and organization seat governance (`backend/src/tenancy/tenantService.js`)
  - RBAC-protected tenant provisioning and live feature flag toggles (`PATCH /api/tenants/:tenantId/flags`)

- **Assessment 12 — Automated Testing Pyramid, Concurrency & Contract Verification**
  - End-to-end cross-domain lifecycle tests, 15-request parallel enrollment concurrency verification, and HTTP contract assertions (`backend/src/__tests__/e2eContract.test.js`)

- **Assessment 13 — Containerization, Docker Compose & GitHub Actions CI/CD**
  - Multi-stage non-root Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`), full-stack `docker-compose.yml`, and automated GitHub Actions CI/CD workflow (`.github/workflows/ci-cd.yml`)

- **Assessment 14 — Cloud Deployment Blueprints & Production Runbooks**
  - Render (`render.yaml`) and Vercel (`frontend/vercel.json`) deployment manifests plus incident mitigation & operations runbook (`docs/production-runbook.md`)

- **Assessment 15 — Final Capstone Release Gate & Live Cloud Deployment**
  - Automated post-deploy smoke verification suite (`backend/scripts/smokeVerify.js`) and live cloud deployment configuration for Render + Vercel

## Project Structure

```text
edusphere-platform/
├── .github/workflows/      # GitHub Actions CI/CD pipeline
├── frontend/               # Next.js 14 App Router + TypeScript + Tailwind CSS + Vercel config
├── backend/                # Express.js REST API, Prisma ORM, Auth, Billing, Tenancy & AI
│   ├── prisma/             # PostgreSQL schema & idempotent seed script
│   ├── scripts/            # Post-deployment release smoke verification suite
│   ├── src/ai/             # AI evaluation harness & golden regression benchmarks
│   ├── src/billing/        # Subscription plans, invoice checkout & HMAC webhook handler
│   ├── src/cache/          # TTL cache-aside store & hit-rate telemetry
│   ├── src/db/             # Prisma client lifecycle & persistence mode selector
│   ├── src/middleware/     # JWT auth, RBAC role guards, security headers & rate limiter
│   ├── src/observability/  # Correlation ID tracing, JSON logger & Prometheus registry
│   ├── src/queue/          # Asynchronous background job queue, retries & DLQ
│   ├── src/repositories/   # Dual-mode PostgreSQL / memory data access layer
│   ├── src/routes/         # Auth, tenants, courses, enrollments, assessments, billing & AI
│   ├── src/security/       # Password hashing, JWT signing/verification & user store
│   ├── src/services/       # Grounded AI orchestration and guardrail logic
│   ├── src/tenancy/        # Multi-tenant isolation & runtime feature flag manager
│   ├── src/validators/     # Request payload schema validation
│   └── src/__tests__/      # Unit, integration, concurrency & E2E contract test suites
├── render.yaml             # Render cloud deployment blueprint for backend API
├── docker-compose.yml      # Multi-service PostgreSQL + Backend + Frontend orchestration
├── docs/                   # Per-assessment architecture notes & production runbook
└── README.md               # Project overview and complete assessment log