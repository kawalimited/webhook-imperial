"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Eye,
  Hash,
  MessageSquare,
  Layers,
  RotateCcw,
  Send,
  UserCog,
} from "lucide-react";
import { ChannelIcon } from "@/components/ChannelIcon";
import { ConfirmSendModal } from "@/components/ConfirmSendModal";
import { DiscordPreview } from "@/components/DiscordPreview";
import { EmbedBuilder } from "@/components/EmbedBuilder";
import { MentionManager } from "@/components/MentionManager";
import { StatusBadge } from "@/components/StatusBadge";
import {
  DISCORD_LIMITS,
  validateComposerPayload,
} from "@/lib/discord-mapper";
import {
  createBlockId,
  getDefaultTemplate,
  getDefaultTextTemplate,
} from "@/lib/templates";
import type {
  ComposerPayload,
  FlexibleEmbed,
  MentionSettings,
  MessageMode,
  PublicChannelInfo,
  UploadedImageRef,
} from "@/types/webhook";

interface ChannelWorkspaceProps {
  channel: PublicChannelInfo;
}

export function ChannelWorkspace({ channel }: ChannelWorkspaceProps) {
  const [mode, setMode] = useState<MessageMode>("embed");
  const [username, setUsername] = useState("Imperial Hardcore");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [textContent, setTextContent] = useState(() =>
    getDefaultTextTemplate(channel.id)
  );
  const [embeds, setEmbeds] = useState<FlexibleEmbed[]>(() =>
    getDefaultTemplate(channel.id)
  );
  const [mentions, setMentions] = useState<MentionSettings>({
    allowEveryone: false,
    allowHere: false,
    roleIds: [],
  });

  // Upload state disimpan in-memory selama sesi halaman
  const [uploads, setUploads] = useState<Record<string, UploadedImageRef>>({});
  const filesMapRef = useRef<Map<string, File>>(new Map());
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [resultBanner, setResultBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Bersihkan seluruh Object URL saat unmount
  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  function handleUploadFile(file: File, onReady: (fileKey: string) => void) {
    const fileKey = createBlockId("img");
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);
    filesMapRef.current.set(fileKey, file);

    setUploads((prev) => ({
      ...prev,
      [fileKey]: {
        fileKey,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        previewUrl,
      },
    }));

    onReady(fileKey);
  }

  function handleRemoveFile(fileKey: string) {
    const existing = uploads[fileKey];
    if (existing) {
      URL.revokeObjectURL(existing.previewUrl);
      previewUrlsRef.current.delete(existing.previewUrl);
    }
    filesMapRef.current.delete(fileKey);
    setUploads((prev) => {
      const next = { ...prev };
      delete next[fileKey];
      return next;
    });
  }

  function handleResetTemplate() {
    // Hapus upload lokal
    previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    previewUrlsRef.current.clear();
    filesMapRef.current.clear();
    setUploads({});

    setUsername("Imperial Hardcore");
    setAvatarUrl("");
    setTextContent(getDefaultTextTemplate(channel.id));
    setEmbeds(getDefaultTemplate(channel.id));
    setMentions({ allowEveryone: false, allowHere: false, roleIds: [] });
    setResultBanner(null);
  }

  function insertTextToken(token: string) {
    setTextContent((prev) => {
      if (!prev.trim()) return token;
      return `${prev}\n${token}`;
    });
  }

  const composerPayload: ComposerPayload = useMemo(
    () => ({
      channelId: channel.id,
      mode,
      username,
      avatarUrl,
      textContent: mode === "text" ? textContent : textContent.trim() === getDefaultTextTemplate(channel.id).trim() ? "" : textContent,
      embeds,
      mentions,
    }),
    [avatarUrl, channel.id, embeds, mentions, mode, textContent, username]
  );

  // Gunakan map key sederhana untuk preview/validasi lokal
  const localAttachmentMap = useMemo(() => {
    const m = new Map<string, string>();
    Object.keys(uploads).forEach((k) => m.set(k, k));
    return m;
  }, [uploads]);

  const { issues, totalEmbedChars, mappedEmbeds } = useMemo(
    () => validateComposerPayload(composerPayload, localAttachmentMap),
    [composerPayload, localAttachmentMap]
  );

  const isConfigured = channel.status === "CONFIGURED";
  const canSubmit = isConfigured && issues.length === 0 && !sending;

  function openConfirmDialog() {
    setResultBanner(null);
    if (!isConfigured) {
      setResultBanner({
        type: "error",
        message:
          "Webhook channel ini berstatus NOT CONFIGURED. Tambahkan Environment Variable terlebih dahulu di Vercel.",
      });
      return;
    }
    if (issues.length > 0) {
      setResultBanner({
        type: "error",
        message: issues[0].message,
      });
      return;
    }
    setConfirmOpen(true);
  }

  async function handleConfirmSend() {
    if (sending) return;
    setSending(true);
    setResultBanner(null);

    try {
      const formData = new FormData();
      formData.append("payload", JSON.stringify(composerPayload));

      // Hanya lampirkan file yang masih dirujuk oleh embed aktif
      const usedFileKeys = new Set<string>();
      if (mode === "embed") {
        embeds.forEach((e) => {
          e.blocks.forEach((b) => {
            if (
              (b.type === "image" || b.type === "thumbnail") &&
              b.source === "upload" &&
              b.fileKey
            ) {
              usedFileKeys.add(b.fileKey);
            }
          });
        });
      }

      usedFileKeys.forEach((key) => {
        const file = filesMapRef.current.get(key);
        if (file) {
          formData.append(`file:${key}`, file, file.name);
        }
      });

      const res = await fetch("/api/send", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setResultBanner({
          type: "error",
          message:
            data.error ||
            `Gagal mengirim pesan ke ${channel.discordChannel} (HTTP ${res.status}).`,
        });
      } else {
        setResultBanner({
          type: "success",
          message:
            data.message ||
            `Pesan berhasil dikirim ke Discord channel ${channel.discordChannel}.`,
        });
      }
    } catch {
      setResultBanner({
        type: "error",
        message:
          "Koneksi terputus saat mengirim permintaan. Periksa jaringan Anda sebelum mencoba kembali.",
      });
    } finally {
      setSending(false);
      setConfirmOpen(false);
    }
  }

  const activeUploadCount = useMemo(() => {
    if (mode !== "embed") return 0;
    const keys = new Set<string>();
    embeds.forEach((e) => {
      e.blocks.forEach((b) => {
        if (
          (b.type === "image" || b.type === "thumbnail") &&
          b.source === "upload" &&
          b.fileKey &&
          uploads[b.fileKey]
        ) {
          keys.add(b.fileKey);
        }
      });
    });
    return keys.size;
  }, [embeds, mode, uploads]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="imperial-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-imperial-red/40 bg-imperial-crimson/40 text-imperial-red">
              <ChannelIcon name={channel.iconName} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-xl font-bold tracking-wider text-white sm:text-2xl">
                  {channel.title}
                </h1>
                <StatusBadge status={channel.status} />
              </div>
              <p className="mt-1 text-sm text-imperial-muted">
                {channel.description}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-imperial-border bg-imperial-bg px-2.5 py-1 text-xs text-imperial-text">
                <Hash className="h-3.5 w-3.5 text-imperial-red" />
                <span>Discord Channel: {channel.discordChannel}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetTemplate}
            className="imperial-btn-secondary self-start text-xs sm:self-center"
            title="Kembalikan konten ke template awal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Template
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {resultBanner && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
            resultBanner.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-imperial-red/50 bg-imperial-red/15 text-red-200"
          }`}
        >
          {resultBanner.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-imperial-red" />
          )}
          <div className="min-w-0 flex-1">{resultBanner.message}</div>
        </div>
      )}

      {/* Not Configured Warning */}
      {!isConfigured && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            Webhook untuk <strong>{channel.discordChannel}</strong> belum diatur di Environment Variables server. Anda tetap dapat menyusun dan melihat Live Preview, tetapi pengiriman dinonaktifkan hingga status menjadi <strong>CONFIGURED</strong>.
          </p>
        </div>
      )}

      {/* Mobile Tab Switcher (Editor / Preview) */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-imperial-border bg-imperial-surface p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("editor")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-colors ${
            mobileTab === "editor"
              ? "bg-imperial-red text-white"
              : "text-imperial-muted hover:text-white"
          }`}
        >
          <Layers className="h-4 w-4" />
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-colors ${
            mobileTab === "preview"
              ? "bg-imperial-red text-white"
              : "text-imperial-muted hover:text-white"
          }`}
        >
          <Eye className="h-4 w-4" />
          Live Preview
        </button>
      </div>

      {/* Main Grid: Editor + Sticky Live Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Composer */}
        <div
          className={`space-y-5 lg:col-span-7 ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Mode Selector */}
          <div className="imperial-card p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-imperial-muted">
              Message Type Selector
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("text")}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  mode === "text"
                    ? "border-imperial-red bg-imperial-red text-white"
                    : "border-imperial-border bg-imperial-bg text-imperial-muted hover:border-imperial-border-light hover:text-white"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                TEXT MESSAGE
              </button>
              <button
                type="button"
                onClick={() => setMode("embed")}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  mode === "embed"
                    ? "border-imperial-red bg-imperial-red text-white"
                    : "border-imperial-border bg-imperial-bg text-imperial-muted hover:border-imperial-border-light hover:text-white"
                }`}
              >
                <Layers className="h-4 w-4" />
                EMBED MESSAGE
              </button>
            </div>
          </div>

          {/* Sender Identity */}
          <div className="imperial-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-imperial-muted">
              <UserCog className="h-4 w-4 text-imperial-red" />
              Identitas Pengirim (Opsional)
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs text-imperial-muted">
                  Custom Username
                </label>
                <input
                  type="text"
                  maxLength={DISCORD_LIMITS.MAX_USERNAME}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Imperial Hardcore"
                  className="imperial-input"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs text-imperial-muted">
                  Custom Avatar URL
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://... (kosong = default webhook)"
                  className="imperial-input"
                />
              </div>
            </div>
          </div>

          {/* Message Content / Flexible Embed Builder */}
          <div className="imperial-card p-4 space-y-4">
            {mode === "text" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-imperial-muted">
                    Isi Pesan (Discord Markdown)
                  </span>
                  <span
                    className={
                      textContent.length > DISCORD_LIMITS.MAX_CONTENT
                        ? "font-semibold text-red-400"
                        : "text-imperial-dim"
                    }
                  >
                    {textContent.length} / {DISCORD_LIMITS.MAX_CONTENT}
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Tulis pesan Discord di sini... Mendukung **bold**, *italic*, __underline__, ~~strikethrough~~, `code`, [link](https://...), dan mention."
                  className="imperial-input resize-y font-sans"
                />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-imperial-muted">
                      Teks Tambahan di Atas Embed (Opsional)
                    </span>
                    <span className="text-imperial-dim">
                      {composerPayload.textContent.length} / {DISCORD_LIMITS.MAX_CONTENT}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={composerPayload.textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Opsional: tulis teks atau sisipkan @everyone / @here / role mention di atas embed..."
                    className="imperial-input resize-y text-xs"
                  />
                </div>

                <EmbedBuilder
                  embeds={embeds}
                  totalEmbedChars={totalEmbedChars}
                  uploads={uploads}
                  onChangeEmbeds={setEmbeds}
                  onUploadFile={handleUploadFile}
                  onRemoveFile={handleRemoveFile}
                />
              </>
            )}
          </div>

          {/* Mention Manager */}
          <div className="imperial-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-imperial-muted">
              <AtSign className="h-4 w-4 text-imperial-red" />
              Mention Manager
            </div>
            <MentionManager
              mentions={mentions}
              onChange={setMentions}
              onInsertToken={insertTextToken}
            />
          </div>

          {/* Validation Summary */}
          {issues.length > 0 && (
            <div className="rounded-xl border border-imperial-red/40 bg-imperial-red/10 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-300">
                <AlertCircle className="h-4 w-4" />
                Periksa Validasi Sebelum Mengirim ({issues.length})
              </div>
              <ul className="list-inside list-disc space-y-0.5 text-xs text-red-200/90">
                {issues.slice(0, 5).map((issue, idx) => (
                  <li key={`${issue.field}-${idx}`}>{issue.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Submit Action Bar */}
          <div className="imperial-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-imperial-muted">
              Tujuan:{" "}
              <strong className="text-white">{channel.discordChannel}</strong>
              {mode === "embed" && (
                <span className="ml-2 text-imperial-dim">
                  • {mappedEmbeds.length} embed siap
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={openConfirmDialog}
              disabled={!canSubmit}
              className="imperial-btn-primary w-full px-6 py-3 sm:w-auto"
            >
              <Send className="h-4 w-4" />
              {sending ? "MENGIRIM..." : "SEND TO DISCORD"}
            </button>
          </div>
        </div>

        {/* Right Column: Sticky Live Preview */}
        <div
          className={`lg:col-span-5 ${
            mobileTab === "editor" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="lg:sticky lg:top-6 space-y-3">
            <DiscordPreview
              mode={mode}
              username={username}
              avatarUrl={avatarUrl}
              textContent={composerPayload.textContent}
              embeds={embeds}
              mentions={mentions}
              uploads={uploads}
              channelLabel={channel.discordChannel}
            />
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmSendModal
        open={confirmOpen}
        channelTitle={channel.title}
        discordChannel={channel.discordChannel}
        mode={mode}
        username={username}
        embedCount={mappedEmbeds.length}
        uploadCount={activeUploadCount}
        mentions={mentions}
        sending={sending}
        onCancel={() => {
          if (!sending) setConfirmOpen(false);
        }}
        onConfirm={handleConfirmSend}
      />
    </div>
  );
}
