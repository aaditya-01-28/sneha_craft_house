import { formatINR } from "@/lib/utils";

export interface OrderConfirmationEmailInput {
  toEmail: string;
  customerName: string;
  orderNumber: string;
  paymentMethod: string;
  subtotalPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  dispatchTimeline: string;
  deliveryTimeline: string;
  items: Array<{
    titleSnapshot: string;
    variantSnapshot: string;
    quantity: number;
    lineTotalPaise: number;
  }>;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildOrderConfirmationHtml(input: OrderConfirmationEmailInput): string {
  const rows = input.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #E4DBD0;font-size:14px;color:#2C2420;">
          <strong>${escapeHtml(item.titleSnapshot)}</strong><br/>
          <span style="color:#6B5F58;font-size:12px;">${escapeHtml(item.variantSnapshot)} × ${item.quantity}</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #E4DBD0;font-size:14px;color:#2C2420;text-align:right;vertical-align:top;">
          ${escapeHtml(formatINR(item.lineTotalPaise))}
        </td>
      </tr>`
    )
    .join("");

  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:24px;background:#FAF6F0;font-family:Arial,sans-serif;color:#2C2420;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #E4DBD0;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="background:#2C2420;padding:20px 24px;color:#FAF6F0;">
            <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;font-weight:500;">Sneha's Craft House</h1>
            <p style="margin:4px 0 0;font-size:12px;color:#E4DBD0;">Order Confirmation • Handcrafted Botanicals</p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px;">
            <p style="margin:0 0 8px;font-size:16px;">Hi ${escapeHtml(input.customerName)},</p>
            <p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#6B5F58;">
              Thank you for ordering from Sneha's Craft House! We have received your order
              <strong style="color:#2C2420;">${escapeHtml(input.orderNumber)}</strong> and will begin crafting it shortly.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E4DBD0;">
              ${rows}
            </table>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px;">
              <tr>
                <td style="padding:4px 0;color:#6B5F58;">Subtotal</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(formatINR(input.subtotalPaise))}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#6B5F58;">Shipping</td>
                <td style="padding:4px 0;text-align:right;">${input.shippingPaise === 0 ? "FREE" : escapeHtml(formatINR(input.shippingPaise))}</td>
              </tr>
              ${input.codFeePaise > 0 ? `
              <tr>
                <td style="padding:4px 0;color:#6B5F58;">COD Handling Fee</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(formatINR(input.codFeePaise))}</td>
              </tr>` : ""}
              <tr>
                <td style="padding:10px 0 0;border-top:1px solid #E4DBD0;font-weight:bold;font-size:16px;">Total (${escapeHtml(input.paymentMethod)})</td>
                <td style="padding:10px 0 0;border-top:1px solid #E4DBD0;font-weight:bold;font-size:16px;text-align:right;">${escapeHtml(formatINR(input.totalPaise))}</td>
              </tr>
            </table>
            <div style="margin-top:20px;padding:14px;background:#FAF6F0;border-radius:8px;font-size:13px;color:#6B5F58;">
              <strong style="color:#2C2420;">Delivering to:</strong><br/>
              ${escapeHtml(input.shippingAddress)}, ${escapeHtml(input.city)}, ${escapeHtml(input.state)} – ${escapeHtml(input.pincode)}<br/>
              <span style="display:inline-block;margin-top:6px;">Estimated dispatch: ${escapeHtml(input.dispatchTimeline)} • Delivery: ${escapeHtml(input.deliveryTimeline)}</span>
            </div>
            <p style="margin:20px 0 0;font-size:12px;color:#6B5F58;">
              You can track your order anytime using order number <strong>${escapeHtml(input.orderNumber)}</strong> and your registered mobile number.
            </p>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendOrderConfirmationEmail(
  input: OrderConfirmationEmailInput
): Promise<"SENT" | "LOGGED_DEV" | "SKIPPED" | "FAILED"> {
  if (!input.toEmail || !input.toEmail.includes("@")) {
    return "SKIPPED";
  }

  const html = buildOrderConfirmationHtml(input);
  const subject = `Order Confirmed: ${input.orderNumber} — Sneha's Craft House`;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "orders@snehascrafthouse.in";

  if (!apiKey) {
    console.info(
      `[EMAIL DEV PREVIEW] To: ${input.toEmail} | Subject: ${subject} | Order: ${input.orderNumber} | Total: ${formatINR(input.totalPaise)}`
    );
    return "LOGGED_DEV";
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.toEmail],
        subject,
        html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Resend email error:", res.status, errText);
      return "FAILED";
    }
    return "SENT";
  } catch (err) {
    console.error("Order confirmation email failed:", err);
    return "FAILED";
  }
}

export interface PasswordResetEmailInput {
  toEmail: string;
  customerName: string;
  resetUrl: string;
  expiresMinutes: number;
}

export function buildPasswordResetHtml(input: PasswordResetEmailInput): string {
  const safeName = escapeHtml(input.customerName);
  const safeUrl = escapeHtml(input.resetUrl);
  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:24px;background:#FAF6F0;font-family:Arial,sans-serif;color:#2C2420;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #E4DBD0;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="background:#2C2420;padding:20px 24px;color:#FAF6F0;">
            <h1 style="margin:0;font-family:Georgia,serif;font-size:21px;font-weight:500;">Sneha's Craft House</h1>
            <p style="margin:4px 0 0;font-size:12px;color:#E4DBD0;">Password Reset Request</p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px;">
            <p style="margin:0 0 10px;font-size:15px;">Hi ${safeName},</p>
            <p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#6B5F58;">
              We received a request to reset your password. Click the button below to choose a new password. This link expires in <strong>${input.expiresMinutes} minutes</strong>.
            </p>
            <p style="margin:0 0 20px;">
              <a href="${safeUrl}" style="display:inline-block;background:#2C2420;color:#FAF6F0;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;font-weight:bold;">Reset Password</a>
            </p>
            <p style="margin:0;font-size:12px;line-height:1.5;color:#6B5F58;">
              If you didn't request this, you can safely ignore this email — your password won't change.
            </p>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendPasswordResetEmail(
  input: PasswordResetEmailInput
): Promise<"SENT" | "LOGGED_DEV" | "FAILED"> {
  const html = buildPasswordResetHtml(input);
  const subject = "Reset your password — Sneha's Craft House";
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "orders@snehascrafthouse.in";

  if (!apiKey) {
    console.info(
      `[PASSWORD RESET DEV PREVIEW] To: ${input.toEmail} | Reset URL: ${input.resetUrl} (expires in ${input.expiresMinutes}m)`
    );
    return "LOGGED_DEV";
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.toEmail],
        subject,
        html,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Resend password reset email error:", res.status, errText);
      return "FAILED";
    }
    return "SENT";
  } catch (err) {
    console.error("Password reset email failed:", err);
    return "FAILED";
  }
}
