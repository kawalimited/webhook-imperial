"use client";

import { useState } from "react";

interface ImperialLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}

/**
 * Menampilkan aset logo asli IMPERIAL jika file `public/logo.png` tersedia.
 * Jika belum ada aset logo yang ditambahkan ke repo, fallback ke monogram
 * tipografi "I" sederhana dengan identitas warna Dark Imperial tanpa membuat
 * logo pengganti yang berbeda.
 */
export function ImperialLogo({
  size = "md",
  showSubtitle = false,
}: ImperialLogoProps) {
  const [imgError, setImgError] = useState(false);

  const boxClass =
    size === "lg"
      ? "h-14 w-14 text-2xl"
      : size === "sm"
      ? "h-8 w-8 text-base"
      : "h-10 w-10 text-lg";

  const titleClass =
    size === "lg"
      ? "text-2xl tracking-[0.22em]"
      : size === "sm"
      ? "text-sm tracking-[0.16em]"
      : "text-base tracking-[0.18em]";

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${boxClass} relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-imperial-red/50 bg-imperial-crimson/60 font-display font-bold text-white shadow-imperial-red`}
      >
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/logo.png"
            alt="Imperial Hardcore Logo"
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span aria-hidden="true">I</span>
        )}
      </div>
      <div className="min-w-0 leading-tight">
        <div className={`font-display font-bold text-white ${titleClass}`}>
          IMPERIAL
        </div>
        {showSubtitle && (
          <div className="truncate text-[10px] font-medium uppercase tracking-[0.2em] text-imperial-muted">
            Webhook Management System
          </div>
        )}
      </div>
    </div>
  );
}
