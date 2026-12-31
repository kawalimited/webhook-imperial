"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, RefreshCw, Trash2 } from "lucide-react";
import { DISCORD_LIMITS } from "@/lib/discord-mapper";
import type { UploadedImageRef } from "@/types/webhook";

interface ImageUploadFieldProps {
  label: string;
  source: "upload" | "url";
  url: string;
  fileKey?: string;
  uploads: Record<string, UploadedImageRef>;
  onChangeSource: (source: "upload" | "url") => void;
  onChangeUrl: (url: string) => void;
  onUploadFile: (file: File) => void;
  onRemoveFile: (fileKey: string) => void;
}

export function ImageUploadField({
  label,
  source,
  url,
  fileKey,
  uploads,
  onChangeSource,
  onChangeUrl,
  onUploadFile,
  onRemoveFile,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const currentUpload = fileKey ? uploads[fileKey] : undefined;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!DISCORD_LIMITS.ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Format tidak didukung. Gunakan PNG, JPG, WEBP, atau GIF.");
      return;
    }
    if (file.size === 0 || file.size > DISCORD_LIMITS.MAX_FILE_SIZE_BYTES) {
      setError("Ukuran gambar maksimal 8 MB dan tidak boleh kosong.");
      return;
    }
    onUploadFile(file);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-imperial-muted">{label}</span>
        <div className="inline-flex rounded-md border border-imperial-border bg-imperial-bg p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => onChangeSource("upload")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
              source === "upload"
                ? "bg-imperial-red text-white"
                : "text-imperial-muted hover:text-white"
            }`}
          >
            <ImagePlus className="h-3 w-3" />
            Upload
          </button>
          <button
            type="button"
            onClick={() => onChangeSource("url")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 font-medium transition-colors ${
              source === "url"
                ? "bg-imperial-red text-white"
                : "text-imperial-muted hover:text-white"
            }`}
          >
            <Link2 className="h-3 w-3" />
            URL
          </button>
        </div>
      </div>

      {source === "upload" ? (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />

          {currentUpload ? (
            <div className="flex flex-col gap-3 rounded-lg border border-imperial-border bg-imperial-bg p-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentUpload.previewUrl}
                alt={currentUpload.filename}
                className="h-20 w-20 rounded-md border border-imperial-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-white">
                  {currentUpload.filename}
                </div>
                <div className="text-[11px] text-imperial-dim">
                  {(currentUpload.size / 1024).toFixed(1)} KB • {currentUpload.mimeType}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-md border border-imperial-border bg-imperial-panel px-2.5 py-1 text-[11px] font-medium text-imperial-text hover:border-imperial-border-light"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFile(currentUpload.fileKey)}
                    className="inline-flex items-center gap-1 rounded-md border border-imperial-red/40 bg-imperial-red/10 px-2.5 py-1 text-[11px] font-medium text-red-300 hover:bg-imperial-red/20"
                  >
                    <Trash2 className="h-3 w-3" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-imperial-border-light bg-imperial-bg px-4 py-5 text-center transition-colors hover:border-imperial-red/60 hover:bg-imperial-panel/60"
            >
              <ImagePlus className="h-5 w-5 text-imperial-red" />
              <span className="text-xs font-medium text-white">
                Pilih gambar dari HP / PC
              </span>
              <span className="text-[11px] text-imperial-dim">
                PNG, JPG, WEBP, GIF • Maks 8 MB (dikirim langsung via multipart)
              </span>
            </button>
          )}

          {error && (
            <p className="mt-1.5 text-xs text-red-400" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <input
          type="url"
          value={url}
          onChange={(e) => onChangeUrl(e.target.value)}
          placeholder="https://contoh.com/gambar.png"
          className="imperial-input"
        />
      )}
    </div>
  );
}
