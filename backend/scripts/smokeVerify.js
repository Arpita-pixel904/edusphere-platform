const TARGET_URL = (process.env.TARGET_URL || "http://localhost:4000").replace(/\/$/, "");

async function checkEndpoint(label, path, options = {}) {
  const res = await fetch(`${TARGET_URL}${path}`, options);
  if (!res.ok) {
    throw new Error(`${label} failed with HTTP ${res.status} on ${path}`);
  }
  const data = await res.json();
  console.log(`[PASS] ${label} (${res.status})`);
  return data;
}

async function runSmokeSuite() {
  console.log(`Running EduSphere Release Smoke Suite against ${TARGET_URL}...`);

  await checkEndpoint("Readiness Probe", "/health/ready");
  const catalog = await checkEndpoint("Course Catalog", "/api/courses");
  if (!Array.isArray(catalog.courses) || catalog.courses.length === 0) {
    throw new Error("Course catalog returned empty list.");
  }

  const auth = await checkEndpoint("Admin JWT Login", "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@edusphere.io",
      password: "Admin@123"
    })
  });
  if (!auth.token) {
    throw new Error("JWT token missing from login response.");
  }

  const evalRes = await checkEndpoint("AI Guardrail & Grounding Benchmark", "/api/ai/eval/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" }
  });
  if (evalRes.report?.passRatePercent !== 100) {
    throw new Error(`AI evaluation pass rate below 100%: ${evalRes.report?.passRatePercent}%`);
  }

  await checkEndpoint("Observability Telemetry", "/api/observability/summary");
  console.log("All EduSphere release smoke checks passed!");
}

runSmokeSuite().catch((err) => {
  console.error("[FAIL]", err.message);
  process.exit(1);
});