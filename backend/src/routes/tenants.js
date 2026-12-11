import { Router } from "express";
import {
  tenantStore,
  createTenant,
  updateTenantFlags
} from "../tenancy/tenantService.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    activeTenantId: req.tenant?.id,
    total: tenantStore.tenants.length,
    tenants: tenantStore.tenants
  });
});

router.post("/", requireAuth, requireRole("admin"), (req, res) => {
  const { name, slug, plan, maxSeats } = req.body || {};
  if (!name || typeof name !== "string" || name.trim().length < 3) {
    return res.status(400).json({ error: "Organization name (min 3 chars) is required." });
  }

  const outcome = createTenant({ name, slug, plan, maxSeats });
  if (outcome.conflict) {
    return res.status(409).json({ error: "Tenant slug already exists." });
  }

  return res.status(201).json({ tenant: outcome.tenant });
});

router.get("/:tenantId/flags", (req, res) => {
  const tenant = tenantStore.tenants.find(
    (t) => t.id === req.params.tenantId || t.slug === req.params.tenantId
  );
  if (!tenant) {
    return res.status(404).json({ error: "Tenant not found." });
  }
  return res.json({ tenantId: tenant.id, flags: tenant.flags });
});

router.patch("/:tenantId/flags", requireAuth, requireRole("admin"), (req, res) => {
  const updated = updateTenantFlags(req.params.tenantId, req.body?.flags);
  if (!updated) {
    return res.status(404).json({ error: "Tenant not found." });
  }
  return res.json({ tenant: updated });
});

export default router;