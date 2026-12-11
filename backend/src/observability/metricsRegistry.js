class ObservabilityRegistry {
  constructor() {
    this.reset();
  }

  reset() {
    this.totalRequests = 0;
    this.statusBuckets = { "2xx": 0, "3xx": 0, "4xx": 0, "5xx": 0 };
    this.latenciesMs = [];
    this.routeCounts = new Map();
  }

  recordHttpRequest({ method, path, statusCode, durationMs }) {
    this.totalRequests += 1;

    if (statusCode >= 500) this.statusBuckets["5xx"] += 1;
    else if (statusCode >= 400) this.statusBuckets["4xx"] += 1;
    else if (statusCode >= 300) this.statusBuckets["3xx"] += 1;
    else this.statusBuckets["2xx"] += 1;

    this.latenciesMs.push(durationMs);
    if (this.latenciesMs.length > 500) {
      this.latenciesMs.shift();
    }

    const key = `${method} ${path}`;
    this.routeCounts.set(key, (this.routeCounts.get(key) || 0) + 1);
  }

  getSummary() {
    const sorted = [...this.latenciesMs].sort((a, b) => a - b);
    const avgMs =
      sorted.length > 0
        ? Number((sorted.reduce((acc, v) => acc + v, 0) / sorted.length).toFixed(2))
        : 0;
    const p95Index = sorted.length > 0 ? Math.floor(sorted.length * 0.95) : 0;
    const p95Ms = sorted.length > 0 ? Number(sorted[Math.min(p95Index, sorted.length - 1)].toFixed(2)) : 0;

    return {
      totalRequests: this.totalRequests,
      statusBuckets: this.statusBuckets,
      latency: {
        avgMs,
        p95Ms
      },
      topRoutes: Array.from(this.routeCounts.entries())
        .map(([route, count]) => ({ route, count }))
        .slice(0, 10)
    };
  }

  toPrometheusText() {
    const summary = this.getSummary();
    return [
      "# HELP edusphere_http_requests_total Total HTTP requests processed",
      "# TYPE edusphere_http_requests_total counter",
      `edusphere_http_requests_total ${summary.totalRequests}`,
      `edusphere_http_responses_2xx ${summary.statusBuckets["2xx"]}`,
      `edusphere_http_responses_4xx ${summary.statusBuckets["4xx"]}`,
      `edusphere_http_responses_5xx ${summary.statusBuckets["5xx"]}`,
      "# HELP edusphere_http_latency_p95_ms 95th percentile HTTP latency in milliseconds",
      "# TYPE edusphere_http_latency_p95_ms gauge",
      `edusphere_http_latency_p95_ms ${summary.latency.p95Ms}`
    ].join("\n");
  }
}

export const metricsRegistry = new ObservabilityRegistry();