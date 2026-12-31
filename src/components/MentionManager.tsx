"use client";

import { useState } from "react";
import { AtSign, Plus, ShieldAlert, X } from "lucide-react";
import { isValidSnowflake } from "@/lib/discord-mapper";
import type { MentionSettings } from "@/types/webhook";

interface MentionManagerProps {
  mentions: MentionSettings;
  onChange: (next: MentionSettings) => void;
  onInsertToken: (token: string) => void;
}

export function MentionManager({
  mentions,
  onChange,
  onInsertToken,
}: MentionManagerProps) {
  const [roleInput, setRoleInput] = useState("");
  const [roleError, setRoleError] = useState<string | null>(null);

  function addRole() {
    const cleaned = roleInput.trim();
    if (!cleaned) return;
    if (!isValidSnowflake(cleaned)) {
      setRoleError("Role ID harus berupa 17–20 digit angka Discord Snowflake.");
      return;
    }
    if (mentions.roleIds.includes(cleaned)) {
      setRoleError("Role ID tersebut sudah ditambahkan.");
      return;
    }
    setRoleError(null);
    onChange({
      ...mentions,
      roleIds: [...mentions.roleIds, cleaned],
    });
    setRoleInput("");
  }

  function removeRole(id: string) {
    onChange({
      ...mentions,
      roleIds: mentions.roleIds.filter((r) => r !== id),
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-lg border border-imperial-border bg-imperial-bg/80 p-3 text-xs text-imperial-muted">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-imperial-gold" />
        <p>
          Keamanan <code className="text-imperial-text">allowed_mentions</code> aktif: teks{" "}
          <code className="text-imperial-text">@everyone</code>,{" "}
          <code className="text-imperial-text">@here</code>, atau role di dalam pesan{" "}
          <strong className="text-white">tidak akan memicu notifikasi</strong> kecuali Anda mengaktifkannya di bawah ini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-imperial-border bg-imperial-bg px-3.5 py-2.5 text-xs transition-colors hover:border-imperial-border-light">
          <span className="flex items-center gap-2 font-medium text-white">
            <input
              type="checkbox"
              checked={mentions.allowEveryone}
              onChange={(e) =>
                onChange({ ...mentions, allowEveryone: e.target.checked })
              }
              className="h-4 w-4 rounded border-imperial-border bg-imperial-panel accent-imperial-red"
            />
            Izinkan @everyone
          </span>
          <button
            type="button"
            onClick={() => onInsertToken("@everyone")}
            className="text-[11px] font-medium text-imperial-red hover:underline"
          >
            + Sisipkan
          </button>
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-imperial-border bg-imperial-bg px-3.5 py-2.5 text-xs transition-colors hover:border-imperial-border-light">
          <span className="flex items-center gap-2 font-medium text-white">
            <input
              type="checkbox"
              checked={mentions.allowHere}
              onChange={(e) =>
                onChange({ ...mentions, allowHere: e.target.checked })
              }
              className="h-4 w-4 rounded border-imperial-border bg-imperial-panel accent-imperial-red"
            />
            Izinkan @here
          </span>
          <button
            type="button"
            onClick={() => onInsertToken("@here")}
            className="text-[11px] font-medium text-imperial-red hover:underline"
          >
            + Sisipkan
          </button>
        </label>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-imperial-muted">
          Role Mention (Discord Role ID)
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <AtSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-imperial-dim" />
            <input
              type="text"
              inputMode="numeric"
              value={roleInput}
              onChange={(e) => {
                setRoleInput(e.target.value);
                if (roleError) setRoleError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addRole();
                }
              }}
              placeholder="Contoh: 123456789012345678"
              className="imperial-input pl-8"
            />
          </div>
          <button
            type="button"
            onClick={addRole}
            className="imperial-btn-secondary shrink-0 px-3"
          >
            <Plus className="h-4 w-4" />
            Tambah
          </button>
        </div>

        {roleError && (
          <p className="text-xs text-red-400" role="alert">
            {roleError}
          </p>
        )}

        {mentions.roleIds.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {mentions.roleIds.map((id) => (
              <div
                key={id}
                className="inline-flex items-center gap-1.5 rounded-md border border-imperial-border-light bg-imperial-panel px-2.5 py-1 text-xs text-white"
              >
                <span className="font-mono text-[11px]">{id}</span>
                <button
                  type="button"
                  onClick={() => onInsertToken(`<@&${id}>`)}
                  className="ml-1 text-[10px] font-semibold text-imperial-gold hover:underline"
                  title="Sisipkan mention ke teks pesan"
                >
                  Sisipkan
                </button>
                <button
                  type="button"
                  onClick={() => removeRole(id)}
                  className="text-imperial-dim hover:text-red-400"
                  aria-label={`Hapus role ${id}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
