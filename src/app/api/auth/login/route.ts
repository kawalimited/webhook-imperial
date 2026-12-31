import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginAttempts,
  createAdminSessionCookieValue,
  getAuthEnvStatus,
  getClientIp,
  getSessionCookieOptions,
  recordFailedLogin,
  verifyAdminPassword,
  verifyCsrfOrigin,
} from "@/lib/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Password wajib diisi.").max(256),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { error: "Permintaan ditolak (invalid origin)." },
      { status: 403 }
    );
  }

  const envStatus = getAuthEnvStatus();
  if (!envStatus.ready) {
    return NextResponse.json(
      {
        error: `Konfigurasi server belum lengkap. Tambahkan Environment Variable: ${envStatus.missing.join(", ")}.`,
      },
      { status: 500 }
    );
  }

  const ip = getClientIp(req);
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(
          rate.retryAfterSeconds / 60
        )} menit.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format request tidak valid." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Password wajib diisi." },
      { status: 400 }
    );
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    recordFailedLogin(ip);
    const updated = checkLoginRateLimit(ip);
    const hint =
      updated.remaining > 0
        ? ` Sisa percobaan: ${updated.remaining}.`
        : " Batas percobaan tercapai sementara.";
    return NextResponse.json(
      { error: `Password admin salah.${hint}` },
      { status: 401 }
    );
  }

  clearLoginAttempts(ip);
  const { token, payload } = await createAdminSessionCookieValue();

  const res = NextResponse.json({
    ok: true,
    expiresAt: payload.exp * 1000,
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return res;
}
