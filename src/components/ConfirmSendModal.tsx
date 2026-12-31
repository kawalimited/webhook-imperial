"use client";

import { Send, X } from "lucide-react";
import type { MentionSettings, MessageMode } from "@/types/webhook";

interface ConfirmSendModalProps {
  open: boolean;
  channelTitle: string;
  discordChannel: string;
  mode: MessageMode;
  username: string;
  embedCount: number;
  uploadCount: number;
  mentions: MentionSettings;
  sending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmSendModal({
  open,
  channelTitle,
  discordChannel,
  mode,
  username,
  embedCount,
  uploadCount,
  mentions,
  sending,
  onCancel,
  onConfirm,
}: ConfirmSendModalProps) {
  if (!open) return null;

  const activeMentions = [
    mentions.allowEveryone ? "@everyone" : null,
    mentions.allowHere ? "@here" : null,
    mentions.roleIds.length > 0 ? `${mentions.roleIds.length} role` : null,
  ].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-send-title"
    >
      <div className="imperial-card w-full max-w-md overflow-hidden border-imperial-border-light">
        <div className="flex items-center justify-between border-b border-imperial-border px-5 py-4">
          <h3
            id="confirm-send-title"
            className="font-display text-base font-bold tracking-wider text-white"
          >
            KONFIRMASI PENGIRIMAN
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={sending}
            className="rounded-md p-1 text-imperial-muted hover:bg-imperial-panel hover:text-white disabled:opacity-50"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4 text-sm text-imperial-muted">
          <p>
            Pastikan isi pesan sudah benar sebelum dikirim ke server Discord{" "}
            <strong className="text-white">IMPERIAL HARDCORE</strong>. Satu klik hanya mengirim satu pesan.
          </p>

          <dl className="space-y-2 rounded-lg border border-imperial-border bg-imperial-bg p-3.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-imperial-dim">Tujuan Channel</dt>
              <dd className="font-semibold text-white">
                {channelTitle} ({discordChannel})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-imperial-dim">Mode Pesan</dt>
              <dd className="font-medium uppercase text-white">
                {mode === "embed" ? `Embed (${embedCount} embed)` : "Text Message"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-imperial-dim">Identitas Pengirim</dt>
              <dd className="font-medium text-white">
                {username.trim() || "Default Webhook"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-imperial-dim">Lampiran Gambar</dt>
              <dd className="font-medium text-white">
                {uploadCount > 0 ? `${uploadCount} file upload` : "Tidak ada"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-imperial-dim">Mention Aktif</dt>
              <dd className="font-medium text-imperial-gold">
                {activeMentions.length > 0 ? activeMentions.join(", ") : "Tidak ada"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-imperial-border bg-imperial-bg/50 px-5 py-3.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={sending}
            className="imperial-btn-secondary"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={sending}
            className="imperial-btn-primary"
          >
            <Send className="h-4 w-4" />
            {sending ? "Mengirim..." : "Ya, Kirim Sekarang"}
          </button>
        </div>
      </div>
    </div>
  );
}
