"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { ImperialLogo } from "@/components/ImperialLogo";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || !password.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Login gagal. Periksa password admin Anda.");
        setSubmitting(false);
        return;
      }

      // Pastikan redirect hanya ke path internal
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard";
      setPassword("");

      // Hard navigation setelah login agar browser memastikan cookie HttpOnly
      // langsung aktif dan terhindar dari race condition router.replace + router.refresh di Next.js 14.
      window.location.assign(safeNext);
    } catch {
      setError("Gagal terhubung ke server autentikasi.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-xs font-semibold uppercase tracking-wider text-imperial-muted"
        >
          Admin Password
        </label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-imperial-dim" />
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password administrator"
            className="imperial-input pl-10 pr-11 py-3"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-imperial-dim hover:text-white"
            aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-imperial-red/50 bg-imperial-red/15 px-3.5 py-2.5 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-imperial-red" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !password.trim()}
        className="imperial-btn-primary w-full py-3 font-display tracking-[0.14em]"
      >
        <ShieldCheck className="h-4 w-4" />
        {submitting ? "MEMVERIFIKASI..." : "MASUK PANEL"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex justify-center">
            <ImperialLogo size="lg" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-imperial-red">
              WEBHOOK MANAGEMENT SYSTEM
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-imperial-dim">
              ONE DASHBOARD. EIGHT CHANNELS. FULL CONTROL.
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="imperial-card overflow-hidden border-imperial-border-light">
          <div className="border-b border-imperial-border bg-imperial-panel/70 px-6 py-4 text-center">
            <h1 className="font-display text-lg font-bold tracking-[0.2em] text-white">
              ADMIN ACCESS
            </h1>
            <p className="mt-1 text-xs text-imperial-muted">
              IMPERIAL HARDCORE • Internal Discord Panel
            </p>
          </div>

          <div className="p-6">
            <Suspense
              fallback={
                <div className="py-6 text-center text-xs text-imperial-dim">
                  Memuat formulir...
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-imperial-dim">
          AUTHORIZED ACCESS ONLY
        </footer>
      </div>
    </div>
  );
}
