import crypto from "node:crypto";

const seedTenants = [
  {
    id: "tenant-default",
    slug: "edusphere-public",
    name: "EduSphere Public Academy",
    plan: "enterprise",
    maxSeats: 500,
    activeSeats: 142,
    flags: {
      aiCopilotEnabled: true,
      certificateAutoIssue: true,
      strictSsoOnly: false
    }
  },
  {
    id: "tenant-apex",
    slug: "apex-engineering",
    name: "Apex Cloud Engineering Cohort",
    plan: "enterprise",
    maxSeats: 50,
    activeSeats: 38,
    flags: {
      aiCopilotEnabled: true,
      certificateAutoIssue: true,
      strictSsoOnly: true
    }
  }
];

export const tenantStore = {
  tenants: structuredClone(seedTenants)
};

export function resetTenants() {
  tenantStore.tenants = structuredClone(seedTenants);
}

export function resolveTenantContext(req, res, next) {
  const headerId = req.header("X-Tenant-Id");
  const tenant =
    tenantStore.tenants.find((t) => t.id === headerId || t.slug === headerId) ||
    tenantStore.tenants[0];
  req.tenant = tenant;
  res.setHeader("X-Tenant-Id", tenant.id);
  next();
}

export function createTenant({ name, slug, plan = "pro", maxSeats = 25 }) {
  const cleanSlug =
    slug?.trim().toLowerCase() ||
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

  if (tenantStore.tenants.some((t) => t.slug === cleanSlug)) {
    return { conflict: true };
  }

  const tenant = {
    id: `tenant-${crypto.randomUUID().slice(0, 8)}`,
    slug: cleanSlug,
    name: name.trim(),
    plan,
    maxSeats: Number(maxSeats) || 25,
    activeSeats: 1,
    flags: {
      aiCopilotEnabled: true,
      certificateAutoIssue: plan !== "free",
      strictSsoOnly: false
    }
  };

  tenantStore.tenants.push(tenant);
  return { tenant };
}

export function updateTenantFlags(tenantId, flagUpdates) {
  const tenant = tenantStore.tenants.find((t) => t.id === tenantId || t.slug === tenantId);
  if (!tenant) return null;

  for (const [key, val] of Object.entries(flagUpdates || {})) {
    if (typeof val === "boolean") {
      tenant.flags[key] = val;
    }
  }
  return tenant;
}