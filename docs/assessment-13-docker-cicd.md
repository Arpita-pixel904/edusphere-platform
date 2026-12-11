# Assessment 13: Containerization, Docker Compose & GitHub Actions CI/CD

## Delivered Capabilities
- **Hardened Container Images (`backend/Dockerfile`, `frontend/Dockerfile`)**:
  - Multi-stage builds running under non-root `node` user with embedded `/health/live` Docker healthchecks.
- **Full-Stack Compose Stack (`docker-compose.yml`)**:
  - Orchestrates PostgreSQL 16 (with persistent volume and readiness check), Express Backend API (`:4000`), and Next.js Frontend (`:3000`).
- **Automated CI/CD Workflow (`.github/workflows/ci-cd.yml`)**:
  - Runs Prisma schema generation, backend integration/contract tests, frontend unit tests, and production Next.js builds on every push and pull request.