import crypto from "crypto";

export interface PaymentInitResult {
  provider: "COD" | "RAZORPAY";
  paymentStatus: "COD_PENDING" | "PENDING";
  externalOrderId?: string;
  redirectOrCheckoutHint?: string;
}

export interface PaymentProvider {
  name: "COD" | "RAZORPAY";
  isEnabled(): boolean;
  initiateOrder(params: {
    orderNumber: string;
    amountPaise: number;
    currency: "INR";
  }): Promise<PaymentInitResult>;
}

export const codPaymentProvider: PaymentProvider = {
  name: "COD",
  isEnabled: () => true,
  async initiateOrder() {
    return {
      provider: "COD",
      paymentStatus: "COD_PENDING",
    };
  },
};

export const razorpayPaymentProvider: PaymentProvider = {
  name: "RAZORPAY",
  isEnabled: () =>
    process.env.RAZORPAY_ENABLED === "true" &&
    Boolean(process.env.RAZORPAY_KEY_ID) &&
    Boolean(process.env.RAZORPAY_KEY_SECRET),
  async initiateOrder({ orderNumber, amountPaise }) {
    if (!this.isEnabled()) {
      throw new Error("Online payment gateway (Razorpay) is not enabled yet.");
    }
    // Phase 2 drop-in: call Razorpay Orders API (https://api.razorpay.com/v1/orders)
    // using Basic Auth with RAZORPAY_KEY_ID:RAZORPAY_KEY_SECRET and return order.id.
    return {
      provider: "RAZORPAY",
      paymentStatus: "PENDING",
      externalOrderId: `rzp_stub_${orderNumber}`,
      redirectOrCheckoutHint: `Ready for ₹${(amountPaise / 100).toFixed(2)}`,
    };
  },
};

/**
 * Verifies Razorpay HMAC-SHA256 webhook signature against the raw request body
 * using a timing-safe comparison to prevent spoofing and timing attacks.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function hashPayload(rawBody: string): string {
  return crypto.createHash("sha256").update(rawBody).digest("hex");
}
