import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionTokenEdge,
  verifySessionTokenEdge,
  type SessionPayload,
} from "@/lib/session-edge";

export { SESSION_COOKIE_NAME, SESSION_TTL_SECONDS };

// Rate limiter sederhana in-memory (berfungsi per-instance serverless/node)
interface AttemptRecord {
  count: number;
  resetAt: number;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit
const loginAttempts = new Map<string, AttemptRecord>();

export function getAuthEnvStatus(): { ready: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.trim().length === 0) {
    missing.push("ADMIN_PASSWORD");
  }
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.trim().length < 16) {
    missing.push("SESSION_SECRET (min 16 karakter)");
  }
  return { ready: missing.length === 0, missing };
}

export function verifyAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length === 0 || typeof input !== "string") {
    return false;
  }
  const inputHash = crypto.createHash("sha256").update(input, "utf8").digest();
  const expectedHash = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export async function createAdminSessionCookieValue(): Promise<{
  token: string;
  payload: SessionPayload;
}> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET belum dikonfigurasi dengan benar.");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role: "admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const token = await signSessionTokenEdge(payload, secret);
  return { token, payload };
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionTokenEdge(token, process.env.SESSION_SECRET);
}

export async function getSessionFromRequest(
  req: NextRequest
): Promise<SessionPayload | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionTokenEdge(token, process.env.SESSION_SECRET);
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const rec = loginAttempts.get(ip);

  // Bersihkan entri kedaluwarsa sesekali
  if (loginAttempts.size > 500) {
    for (const [k, v] of Array.from(loginAttempts.entries())) {
      if (v.resetAt <= now) loginAttempts.delete(k);
    }
  }

  if (!rec || rec.resetAt <= now) {
    return { allowed: true, remaining: MAX_ATTEMPTS, retryAfterSeconds: 0 };
  }

  if (rec.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }

  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - rec.count,
    retryAfterSeconds: 0,
  };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    rec.count += 1;
    loginAttempts.set(ip, rec);
  }
}

export function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

export function verifyCsrfOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin) {
    // Izinkan request non-browser/same-origin tanpa header Origin
    return req.headers.get("sec-fetch-site") !== "cross-site";
  }
  try {
    const originHost = new URL(origin).host;
    return Boolean(host && originHost === host);
  } catch {
    return false;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
