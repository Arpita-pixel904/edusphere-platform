# Assessment 08: Observability, Structured Logging & Distributed Tracing

## Delivered Capabilities
- **Correlation ID Tracing (`backend/src/observability/logger.js`)**:
  - Propagates incoming `X-Request-Id` headers or generates unique trace IDs per HTTP request and attaches them to responses and structured JSON logs.
- **Metrics & Prometheus Exporter (`backend/src/observability/metricsRegistry.js`)**:
  - Aggregates HTTP status buckets (`2xx`, `4xx`, `5xx`), average and `p95` latencies, and route request counts.
  - Exposes `GET /api/observability/summary`, `GET /api/observability/logs`, and Prometheus text format at `GET /api/observability/prometheus`.
- **Kubernetes Health Probes**:
  - Dedicated liveness (`/health/live`) and readiness (`/health/ready`) endpoints.