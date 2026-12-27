import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { calculateOrderTotals, DEFAULT_SETTINGS } from "../src/lib/settings";
import { verifyRazorpayWebhookSignature } from "../src/lib/payments";
import { phoneSchema, pincodeSchema, checkoutSchema } from "../src/lib/validation";
import {
  buildWhatsAppUrl,
  formatINR,
  formatWhatsAppDisplay,
  safeExternalUrl,
  slugify,
} from "../src/lib/utils";
import { buildOrderConfirmationHtml, buildPasswordResetHtml } from "../src/lib/email";

test("calculateOrderTotals charges flat shipping below free-shipping threshold", () => {
  const totals = calculateOrderTotals(50000, "COD", DEFAULT_SETTINGS);
  assert.equal(totals.shippingPaise, 7900);
  assert.equal(totals.codFeePaise, 4900);
  assert.equal(totals.totalPaise, 50000 + 7900 + 4900);
});

test("calculateOrderTotals waives shipping at or above ₹999 threshold", () => {
  const totals = calculateOrderTotals(99900, "COD", DEFAULT_SETTINGS);
  assert.equal(totals.shippingPaise, 0);
  assert.equal(totals.codFeePaise, 4900);
  assert.equal(totals.totalPaise, 99900 + 4900);
});

test("calculateOrderTotals omits COD fee for prepaid RAZORPAY orders", () => {
  const totals = calculateOrderTotals(120000, "RAZORPAY", DEFAULT_SETTINGS);
  assert.equal(totals.shippingPaise, 0);
  assert.equal(totals.codFeePaise, 0);
  assert.equal(totals.totalPaise, 120000);
});

test("verifyRazorpayWebhookSignature accepts valid HMAC-SHA256 and rejects tampering", () => {
  const secret = "test_webhook_secret_key";
  const body = JSON.stringify({ event: "payment.captured", id: "evt_1" });
  const sig = crypto.createHmac("sha256", secret).update(body).digest("hex");

  assert.equal(verifyRazorpayWebhookSignature(body, sig, secret), true);
  assert.equal(verifyRazorpayWebhookSignature(body + " ", sig, secret), false);
  assert.equal(verifyRazorpayWebhookSignature(body, sig, "wrong_secret"), false);
  assert.equal(verifyRazorpayWebhookSignature(body, null, secret), false);
});

test("phoneSchema and pincodeSchema validate Indian formats strictly", () => {
  assert.equal(phoneSchema.safeParse("9876543210").success, true);
  assert.equal(phoneSchema.safeParse("+91 9876543210").success, true);
  assert.equal(phoneSchema.safeParse("1234567890").success, false);
  assert.equal(phoneSchema.safeParse("98765").success, false);

  assert.equal(pincodeSchema.safeParse("411001").success, true);
  assert.equal(pincodeSchema.safeParse("011001").success, false);
  assert.equal(pincodeSchema.safeParse("4110").success, false);
});

test("checkoutSchema requires valid address and non-empty items", () => {
  const bad = checkoutSchema.safeParse({
    customerName: "A",
    customerPhone: "123",
    shippingAddress: "short",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    items: [],
  });
  assert.equal(bad.success, false);
});

test("safeExternalUrl allows http/https and blocks javascript: URLs", () => {
  assert.equal(safeExternalUrl("https://instagram.com/sneha"), "https://instagram.com/sneha");
  assert.equal(safeExternalUrl("javascript:alert(1)"), "");
  assert.equal(safeExternalUrl("data:text/html,hi"), "");
});

test("formatINR and slugify format values cleanly", () => {
  assert.match(formatINR(69900), /699/);
  assert.equal(slugify("Blush Tulip Keepsake Bouquet!"), "blush-tulip-keepsake-bouquet");
});

test("buildOrderConfirmationHtml escapes HTML and includes order details", () => {
  const html = buildOrderConfirmationHtml({
    toEmail: "buyer@example.com",
    customerName: "<script>Sneha</script>",
    orderNumber: "SCH-2026-TEST1",
    paymentMethod: "COD",
    subtotalPaise: 69900,
    shippingPaise: 7900,
    codFeePaise: 4900,
    totalPaise: 82700,
    shippingAddress: "12 Rose Lane",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    dispatchTimeline: "2–4 business days",
    deliveryTimeline: "5–8 business days",
    items: [
      {
        titleSnapshot: "Blush Tulip Bouquet",
        variantSnapshot: "5 Stems",
        quantity: 1,
        lineTotalPaise: 69900,
      },
    ],
  });
  assert.ok(html.includes("SCH-2026-TEST1"));
  assert.ok(html.includes("Blush Tulip Bouquet"));
  assert.ok(!html.includes("<script>"));
});

test("buildPasswordResetHtml escapes HTML and embeds reset link", () => {
  const html = buildPasswordResetHtml({
    toEmail: "buyer@example.com",
    customerName: "<img src=x onerror=alert(1)>Priya",
    resetUrl: "https://sneha-craft-house.workers.dev/reset-password?token=abc123",
    expiresMinutes: 30,
  });
  assert.ok(html.includes("reset-password?token=abc123"));
  assert.ok(html.includes("30 minutes"));
  assert.ok(!html.includes("<img src=x"));
});

test("buildWhatsAppUrl and formatWhatsAppDisplay format Indian numbers cleanly", () => {
  assert.equal(formatWhatsAppDisplay("919241772268"), "+91 92417 72268");
  assert.equal(formatWhatsAppDisplay("9241772268"), "+91 92417 72268");
  assert.equal(
    buildWhatsAppUrl("+91 92417 72268", "Hi! Order query"),
    "https://wa.me/919241772268?text=Hi!%20Order%20query"
  );
  assert.equal(buildWhatsAppUrl("", "test"), "");
});
