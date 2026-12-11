import crypto from "node:crypto";

const WEBHOOK_SECRET = process.env.BILLING_WEBHOOK_SECRET || "edusphere-billing-secret-2026";

export const SUBSCRIPTION_PLANS = [
  {
    id: "plan-free",
    code: "free",
    name: "Starter Learner",
    priceInr: 0,
    seats: 1,
    features: ["Access to free catalog courses", "Basic lesson quizzes", "10 AI Copilot prompts/day"]
  },
  {
    id: "plan-pro",
    code: "pro",
    name: "Pro Career Track",
    priceInr: 1499,
    seats: 1,
    features: ["Unlimited courses & certificates", "Unlimited AI Study Copilot", "Priority assignment grading"]
  },
  {
    id: "plan-enterprise",
    code: "enterprise",
    name: "Enterprise Cohort License",
    priceInr: 9999,
    seats: 25,
    features: ["25 team seats", "Admin analytics & audit logs", "Custom course authoring & SSO"]
  }
];

export const billingStore = {
  invoices: [],
  subscriptions: new Map(),
  processedWebhookIds: new Set()
};

export function resetBillingStore() {
  billingStore.invoices = [];
  billingStore.subscriptions.clear();
  billingStore.processedWebhookIds.clear();
}

export function createCheckoutSession({ learnerId, learnerName, planCode }) {
  const plan = SUBSCRIPTION_PLANS.find((p) => p.code === planCode);
  if (!plan) return null;

  const invoice = {
    id: `inv-${crypto.randomUUID().slice(0, 8)}`,
    learnerId,
    learnerName,
    planCode: plan.code,
    planName: plan.name,
    amountInr: plan.priceInr,
    currency: "INR",
    status: plan.priceInr === 0 ? "paid" : "pending",
    createdAt: new Date().toISOString()
  };

  billingStore.invoices.push(invoice);

  if (plan.priceInr === 0) {
    billingStore.subscriptions.set(learnerId, {
      learnerId,
      learnerName,
      planCode: plan.code,
      status: "active",
      seats: plan.seats,
      activatedAt: new Date().toISOString()
    });
  }

  return invoice;
}

export function signBillingWebhook(rawPayloadString) {
  return crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(rawPayloadString)
    .digest("hex");
}

export function verifyBillingWebhookSignature(rawPayloadString, providedSignature) {
  if (!providedSignature || typeof providedSignature !== "string") return false;
  const expected = signBillingWebhook(rawPayloadString);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(providedSignature.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function processBillingWebhookEvent(event) {
  const { eventId, type, invoiceId } = event || {};
  if (!eventId || !type || !invoiceId) {
    return { error: "eventId, type, and invoiceId are required." };
  }

  if (billingStore.processedWebhookIds.has(eventId)) {
    return { deduplicated: true, eventId };
  }

  const invoice = billingStore.invoices.find((inv) => inv.id === invoiceId);
  if (!invoice) {
    return { notFound: true };
  }

  billingStore.processedWebhookIds.add(eventId);

  if (type === "invoice.paid") {
    invoice.status = "paid";
    invoice.paidAt = new Date().toISOString();
    const plan = SUBSCRIPTION_PLANS.find((p) => p.code === invoice.planCode);
    const sub = {
      learnerId: invoice.learnerId,
      learnerName: invoice.learnerName,
      planCode: invoice.planCode,
      status: "active",
      seats: plan?.seats || 1,
      activatedAt: new Date().toISOString()
    };
    billingStore.subscriptions.set(invoice.learnerId, sub);
    return { processed: true, invoice, subscription: sub };
  }

  if (type === "invoice.failed") {
    invoice.status = "failed";
    return { processed: true, invoice };
  }

  return { processed: true, ignoredType: type };
}