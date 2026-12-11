import { Router } from "express";
import {
  SUBSCRIPTION_PLANS,
  billingStore,
  createCheckoutSession,
  verifyBillingWebhookSignature,
  processBillingWebhookEvent
} from "../billing/billingService.js";

const router = Router();

router.get("/plans", (req, res) => {
  res.json({ plans: SUBSCRIPTION_PLANS });
});

router.post("/checkout", (req, res) => {
  const { learnerId = "learner-arpita", learnerName = "Arpita Gupta", planCode } = req.body || {};
  if (!planCode) {
    return res.status(400).json({ error: "planCode is required." });
  }

  const invoice = createCheckoutSession({ learnerId, learnerName, planCode });
  if (!invoice) {
    return res.status(404).json({ error: `Unknown subscription planCode "${planCode}".` });
  }

  return res.status(201).json({ invoice });
});

router.post("/webhooks", (req, res) => {
  const signature = req.header("X-Billing-Signature");
  const rawBody = JSON.stringify(req.body || {});

  if (!verifyBillingWebhookSignature(rawBody, signature)) {
    return res.status(401).json({ error: "Invalid webhook HMAC signature." });
  }

  const outcome = processBillingWebhookEvent(req.body);
  if (outcome.error) {
    return res.status(400).json({ error: outcome.error });
  }
  if (outcome.notFound) {
    return res.status(404).json({ error: "Target invoice not found." });
  }

  return res.status(200).json(outcome);
});

router.get("/subscriptions/:learnerId", (req, res) => {
  const sub = billingStore.subscriptions.get(req.params.learnerId);
  if (!sub) {
    return res.json({
      subscription: {
        learnerId: req.params.learnerId,
        planCode: "free",
        status: "active",
        seats: 1
      }
    });
  }
  return res.json({ subscription: sub });
});

export default router;