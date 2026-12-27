import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait 15 minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid email and password." },
        { status: 422 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
      select: { id: true, email: true, name: true, role: true, passwordHash: true },
    });

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setAdminSessionCookie({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: "ADMIN",
    });

    await prisma.auditLog.create({
      data: {
        adminUserId: user.id,
        action: "ADMIN_LOGIN",
        entityType: "User",
        entityId: user.id,
        summary: `Admin signed in (${user.email})`,
      },
    });

    return NextResponse.json({ ok: true, name: user.name, email: user.email });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    console.error("Admin login error:", err);
    if (msg.includes("SESSION_SECRET_MISSING")) {
      return NextResponse.json(
        {
          error:
            "Unable to sign in right now. SESSION_SECRET is missing or shorter than 16 characters in Cloudflare Variables & Secrets.",
        },
        { status: 500 }
      );
    }
    if (msg.includes("no such table") || msg.includes("P2021") || msg.includes("D1_ERROR")) {
      return NextResponse.json(
        {
          error:
            "Unable to sign in right now. Database tables are missing or out of sync on Cloudflare D1.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
