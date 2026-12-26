import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";

const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

const TOKEN_TTL_MINUTES = 30;

function getBaseUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl && envUrl.startsWith("http")) {
    return envUrl.replace(/\/$/, "");
  }
  const origin = request.headers.get("origin");
  if (origin && origin.startsWith("http")) {
    return origin.replace(/\/$/, "");
  }
  const host = request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`forgot-pw:${ip}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    });

    // Always return a generic success message to prevent email enumeration
    const genericMessage =
      "If an account exists for that email, we've sent a password reset link. Please check your inbox (and spam folder).";

    if (!user) {
      return NextResponse.json({ ok: true, message: genericMessage });
    }

    const rawToken = crypto.randomBytes(32).toString("base64url");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60 * 1000);

    // Clear previous unused reset tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    });

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    const resetUrl = `${getBaseUrl(request)}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const status = await sendPasswordResetEmail({
      toEmail: user.email,
      customerName: user.name,
      resetUrl,
      expiresMinutes: TOKEN_TTL_MINUTES,
    });

    return NextResponse.json({
      ok: true,
      message:
        status === "LOGGED_DEV" && process.env.NODE_ENV !== "production"
          ? "Reset link generated! Since email sending isn't configured locally, check your terminal logs for the reset URL."
          : genericMessage,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process your request right now. Please try again." },
      { status: 500 }
    );
  }
}
