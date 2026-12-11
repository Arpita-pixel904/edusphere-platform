# EduSphere Production Operations & Incident Runbook

## 1. Health & Readiness Verification
- **Liveness Probe**: `GET /health/live` — Confirms Node.js event loop and process uptime.
- **Readiness Probe**: `GET /health/ready` — Confirms active persistence mode (`memory` or `postgres`) and API readiness.
- **Telemetry & Prometheus**: `GET /api/observability/summary` and `GET /api/observability/prometheus`.

## 2. Incident Mitigation Procedures
- **AI Provider Degradation**: Toggle `AI_SIMULATE_OUTAGE=true` or rely on automatic grounded lesson fallback mode so learners continue receiving cited notes.
- **Stale Catalog Cache**: Authenticate as `admin` and invoke `POST /api/performance/cache/flush` to purge TTL cache buckets immediately.
- **Dead-Letter Queue Recovery**: Inspect `GET /api/jobs` for `deadLetter` entries and re-enqueue failed tasks via `POST /api/jobs/enqueue`.
- **Database Migration Rollout**: Run `npx prisma db push` and `node prisma/seed.js` against `DATABASE_URL` before switching `PERSISTENCE_MODE=postgres`.