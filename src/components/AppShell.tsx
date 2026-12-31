"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { ImperialLogo } from "@/components/ImperialLogo";
import { ChannelIcon } from "@/components/ChannelIcon";
import type { ChannelId, PublicChannelInfo } from "@/types/webhook";

export type AppView = "dashboard" | ChannelId;

interface AppShellProps {
  channels: PublicChannelInfo[];
  sessionExpiresAt: number;
  activeView?: AppView;
  onNavigate?: (view: AppView) => void;
  children: React.ReactNode;
}

export function AppShell({
  channels,
  sessionExpiresAt,
  activeView,
  onNavigate,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [formattedExpiry, setFormattedExpiry] = useState<string>("—");

  // Format tanggal hanya di client untuk mencegah React hydration mismatch
  useEffect(() => {
    try {
      const formatted = new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(sessionExpiresAt));
      setFormattedExpiry(formatted);
    } catch {
      setFormattedExpiry("24 jam");
    }
  }, [sessionExpiresAt]);

  // Tutup sidebar otomatis saat view atau route berubah
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname, activeView]);

  // Kunci scroll body hanya ketika sidebar mobile terbuka + tutup dengan Escape
  useEffect(() => {
    if (!sidebarOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  function handleSelectView(view: AppView) {
    setSidebarOpen(false);
    if (onNavigate) {
      onNavigate(view);
      return;
    }
    window.location.assign(view === "dashboard" ? "/" : `/#${view}`);
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.assign("/login");
    }
  }

  const isDashboardActive = activeView
    ? activeView === "dashboard"
    : pathname === "/dashboard" || pathname === "/";

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-imperial-border bg-imperial-surface px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-lg border border-imperial-border bg-imperial-panel text-imperial-text hover:border-imperial-red/60 active:bg-imperial-elevated"
          aria-label="Buka menu navigasi"
          aria-expanded={sidebarOpen}
          aria-controls="mobile-sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => handleSelectView("dashboard")}
          className="touch-manipulation focus:outline-none"
          aria-label="Kembali ke Dashboard"
        >
          <ImperialLogo size="sm" />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-lg border border-imperial-border bg-imperial-panel text-imperial-muted hover:border-imperial-red/60 hover:text-white active:bg-imperial-elevated disabled:opacity-50"
          aria-label="Logout"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </header>

      {/* Mobile Overlay — hanya aktif/terpasang saat sidebar terbuka */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 touch-manipulation bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="mobile-sidebar"
        aria-hidden={!sidebarOpen ? undefined : false}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-imperial-border bg-imperial-surface transition-transform duration-200 ease-out lg:static lg:z-auto lg:visible lg:pointer-events-auto lg:w-64 lg:max-w-none lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen
            ? "visible pointer-events-auto translate-x-0"
            : "invisible pointer-events-none -translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-imperial-border px-5 py-4">
          <button
            type="button"
            onClick={() => handleSelectView("dashboard")}
            className="touch-manipulation text-left focus:outline-none"
          >
            <ImperialLogo size="md" showSubtitle />
          </button>
          {sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="inline-flex h-9 w-9 touch-manipulation items-center justify-center rounded-md text-imperial-muted hover:bg-imperial-panel hover:text-white active:bg-imperial-elevated lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            <div className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-imperial-dim">
              Overview
            </div>
            <button
              type="button"
              onClick={() => handleSelectView("dashboard")}
              className={`flex w-full touch-manipulation items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isDashboardActive
                  ? "border border-imperial-red/40 bg-imperial-red/15 text-white"
                  : "border border-transparent text-imperial-muted hover:bg-imperial-panel hover:text-white"
              }`}
            >
              <LayoutDashboard
                className={`h-4 w-4 ${
                  isDashboardActive ? "text-imperial-red" : "text-imperial-dim"
                }`}
              />
              Dashboard
            </button>
          </div>

          <div>
            <div className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-imperial-dim">
              Channels ({channels.length})
            </div>
            <ul className="space-y-1">
              {channels.map((ch) => {
                const active = activeView
                  ? activeView === ch.id
                  : pathname === ch.route;
                const configured = ch.status === "CONFIGURED";
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectView(ch.id)}
                      className={`flex w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? "border border-imperial-red/40 bg-imperial-red/15 font-medium text-white"
                          : "border border-transparent text-imperial-muted hover:bg-imperial-panel hover:text-white"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <ChannelIcon
                          name={ch.iconName}
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-imperial-red" : "text-imperial-dim"
                          }`}
                        />
                        <span className="truncate">{ch.name}</span>
                      </span>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          configured ? "bg-emerald-400" : "bg-imperial-red/80"
                        }`}
                        title={ch.status}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Admin Session Footer */}
        <div className="border-t border-imperial-border bg-imperial-bg/60 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-imperial-red/30 bg-imperial-crimson/40 text-imperial-red">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0 text-xs">
              <div className="font-semibold text-white">Admin Session</div>
              <div className="truncate text-imperial-dim" suppressHydrationWarning>
                Aktif hingga {formattedExpiry}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="imperial-btn-secondary w-full touch-manipulation py-2 text-xs font-semibold hover:border-imperial-red/50 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Keluar..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-0 min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
