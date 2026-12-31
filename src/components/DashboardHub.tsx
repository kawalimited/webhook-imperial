"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Hash, Layers } from "lucide-react";
import { AppShell, type AppView } from "@/components/AppShell";
import { ChannelIcon } from "@/components/ChannelIcon";
import { ChannelWorkspace } from "@/components/ChannelWorkspace";
import { StatusBadge } from "@/components/StatusBadge";
import { isValidChannelId } from "@/lib/channels";
import type { PublicChannelInfo } from "@/types/webhook";

interface DashboardHubProps {
  channels: PublicChannelInfo[];
  sessionExpiresAt: number;
}

function parseHashToView(rawHash: string): AppView {
  const cleaned = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!cleaned || cleaned === "dashboard") return "dashboard";
  // Alias singkat bila user mengetik #announce
  if (cleaned === "announce") return "announcement";
  if (isValidChannelId(cleaned)) return cleaned;
  return "dashboard";
}

export function DashboardHub({
  channels,
  sessionExpiresAt,
}: DashboardHubProps) {
  const [activeView, setActiveView] = useState<AppView>("dashboard");

  // Sinkronisasi awal & saat tombol Back/Forward browser ditekan
  useEffect(() => {
    const syncFromHash = () => {
      setActiveView(parseHashToView(window.location.hash));
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const navigate = useCallback((view: AppView) => {
    const nextHash = view === "dashboard" ? "#dashboard" : `#${view}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const totalChannels = channels.length;
  const totalConfigured = useMemo(
    () => channels.filter((c) => c.status === "CONFIGURED").length,
    [channels]
  );

  const activeChannel = useMemo(
    () =>
      activeView === "dashboard"
        ? null
        : channels.find((c) => c.id === activeView) || null,
    [activeView, channels]
  );

  return (
    <AppShell
      channels={channels}
      sessionExpiresAt={sessionExpiresAt}
      activeView={activeView}
      onNavigate={navigate}
    >
      {activeChannel ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => navigate("dashboard")}
            className="inline-flex touch-manipulation items-center gap-2 rounded-lg border border-imperial-border bg-imperial-surface px-3.5 py-2 text-xs font-medium text-imperial-muted transition-colors hover:border-imperial-red/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-imperial-red" />
            Kembali ke Dashboard
          </button>

          <ChannelWorkspace key={activeChannel.id} channel={activeChannel} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Hero / Overview */}
          <div className="imperial-card p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-imperial-red">
                  IMPERIAL HARDCORE
                </div>
                <h1 className="font-display text-2xl font-bold tracking-wider text-white sm:text-3xl">
                  IMPERIAL WEBHOOK MANAGER
                </h1>
                <p className="text-sm text-imperial-muted">
                  ONE DASHBOARD. EIGHT CHANNELS. FULL CONTROL.
                </p>
              </div>

              {/* Real Stats (no fake data) */}
              <div className="grid grid-cols-2 gap-3 sm:w-auto">
                <div className="rounded-xl border border-imperial-border bg-imperial-bg px-4 py-3">
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-imperial-dim">
                    <Layers className="h-3.5 w-3.5 text-imperial-red" />
                    Total Channel
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold text-white">
                    {totalChannels}
                  </div>
                </div>

                <div className="rounded-xl border border-imperial-border bg-imperial-bg px-4 py-3">
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-imperial-dim">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Terkonfigurasi
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold text-white">
                    {totalConfigured}
                    <span className="ml-1 text-sm font-normal text-imperial-dim">
                      / {totalChannels}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Label */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-imperial-muted">
              Daftar Channel Discord
            </h2>
            <p className="text-[11px] text-imperial-dim">
              Status berdasarkan keberadaan Environment Variable (tanpa ping otomatis)
            </p>
          </div>

          {/* 2-Column Channel Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {channels.map((ch) => (
              <div
                key={ch.id}
                className="imperial-card group flex flex-col justify-between p-5 transition-colors hover:border-imperial-red/45"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-imperial-red/35 bg-imperial-crimson/35 text-imperial-red transition-colors group-hover:border-imperial-red/60">
                        <ChannelIcon name={ch.iconName} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold tracking-wide text-white">
                          {ch.name}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-imperial-dim">
                          <Hash className="h-3 w-3" />
                          <span>{ch.discordChannel.replace(/^#/, "")}</span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={ch.status} />
                  </div>

                  <p className="text-sm leading-relaxed text-imperial-muted">
                    {ch.cardDescription}
                  </p>
                </div>

                <div className="mt-5 border-t border-imperial-border/80 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(ch.id)}
                    className="imperial-btn-secondary w-full touch-manipulation justify-between group-hover:border-imperial-red/50 group-hover:bg-imperial-red/10 group-hover:text-white"
                  >
                    <span>Buka Channel {ch.name}</span>
                    <ArrowRight className="h-4 w-4 text-imperial-red transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
