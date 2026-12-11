import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import {
  resetBillingStore,
  signBillingWebhook
} from "../billing/billingService.js";

let server;
let baseUrl;

test.before(async () => {
  process.env.SILENT_LOGS = "true";
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test.beforeEach(() => {
  resetBillingStore();
});

test("Checkout creates pending invoice and signed webhook activates subscription idempotently", async () => {
  const checkoutRes = await fetch(`${baseUrl}/api/billing/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      learnerId: "learner-arpita",
      learnerName: "Arpita Gupta",
      planCode: "pro"
    })
  });
  assert.equal(checkoutRes.status, 201);
  const { invoice } = await checkoutRes.json();
  assert.equal(invoice.status, "pending");

  const webhookPayload = JSON.stringify({
    eventId: "evt-pay-001",
    type: "invoice.paid",
    invoiceId: invoice.id
  });

  const badSigRes = await fetch(`${baseUrl}/api/billing/webhooks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Billing-Signature": "invalid-signature"
    },
    body: webhookPayload
  });
  assert.equal(badSigRes.status, 401);

  const validSig = signBillingWebhook(webhookPayload);
  const okWebhookRes = await fetch(`${baseUrl}/api/billing/webhooks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Billing-Signature": validSig
    },
    body: webhookPayload
  });
  assert.equal(okWebhookRes.status, 200);
  const webhookBody = await okWebhookRes.json();
  assert.equal(webhookBody.subscription.planCode, "pro");
  assert.equal(webhookBody.subscription.status, "active");

  const replayRes = await fetch(`${baseUrl}/api/billing/webhooks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Billing-Signature": validSig
    },
    body: webhookPayload
  });
  const replayBody = await replayRes.json();
  assert.equal(replayBody.deduplicated, true);
});