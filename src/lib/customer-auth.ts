import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { readRuntimeEnv } from "@/lib/auth";

export const CUSTOMER_COOKIE_NAME = "sch_customer_session";
const CUSTOMER_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface CustomerSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
}

function getSecret(): Uint8Array {
  const secret = readRuntimeEnv("SESSION_SECRET");
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET_MISSING");
    }
    return new TextEncoder().encode("dev-only-snehas-craft-house-session-secret-key-2026");
  }
  return new TextEncoder().encode(secret);
}

export async function createCustomerToken(payload: CustomerSessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${CUSTOMER_TTL_SECONDS}s`)
    .sign(getSecret());
}

export async function verifyCustomerToken(token: string): Promise<CustomerSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "CUSTOMER" && payload.role !== "ADMIN")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function setCustomerSessionCookie(payload: CustomerSessionPayload): Promise<void> {
  const token = await createCustomerToken(payload);
  const store = await cookies();
  store.set(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: CUSTOMER_TTL_SECONDS,
  });
}

export async function clearCustomerSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(CUSTOMER_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}

export async function requireCustomerPage(): Promise<CustomerSessionPayload> {
  const session = await getCustomerSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireCustomerApi(): Promise<
  { session: CustomerSessionPayload; error: null } | { session: null; error: NextResponse }
> {
  const session = await getCustomerSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Please sign in first." }, { status: 401 }),
    };
  }
  return { session, error: null };
}
