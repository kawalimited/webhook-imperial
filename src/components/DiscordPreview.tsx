"use client";

import React, { useEffect, useMemo, useState } from "react";
import { DiscordMarkdown } from "@/components/DiscordMarkdown";
import {
  isEmbedEmpty,
  isValidHttpUrl,
  mapFlexibleEmbedToDiscord,
} from "@/lib/discord-mapper";
import type {
  FlexibleEmbed,
  MentionSettings,
  MessageMode,
  UploadedImageRef,
} from "@/types/webhook";

interface DiscordPreviewProps {
  mode: MessageMode;
  username: string;
  avatarUrl: string;
  textContent: string;
  embeds: FlexibleEmbed[];
  mentions: MentionSettings;
  uploads: Record<string, UploadedImageRef>;
  channelLabel: string;
}

function formatPreviewTime(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "Today";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function resolvePreviewImageUrl(
  url: string | undefined,
  uploads: Record<string, UploadedImageRef>,
  fileKeyMap: Map<string, string>
): string | null {
  if (!url) return null;
  if (url.startsWith("attachment://")) {
    const refName = url.slice("attachment://".length);
    const key = fileKeyMap.get(refName);
    if (key && uploads[key]) return uploads[key].previewUrl;
    return null;
  }
  return isValidHttpUrl(url) ? url : null;
}

export const DiscordPreview = React.memo(function DiscordPreview({
  mode,
  username,
  avatarUrl,
  textContent,
  embeds,
  mentions,
  uploads,
  channelLabel,
}: DiscordPreviewProps) {
  const [mounted, setMounted] = useState(false);
  const [currentClock, setCurrentClock] = useState("--:--");

  useEffect(() => {
    setMounted(true);
    try {
      setCurrentClock(
        new Intl.DateTimeFormat("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date())
      );
    } catch {
      setCurrentClock("--:--");
    }
  }, []);

  const displayName = username.trim() || "Imperial Hardcore";
  const validAvatar = avatarUrl.trim() && isValidHttpUrl(avatarUrl) ? avatarUrl.trim() : null;

  const { mappedEmbeds, attachmentReverseMap } = useMemo(() => {
    const attachMap = new Map<string, string>();
    const reverseMap = new Map<string, string>();

    Object.entries(uploads).forEach(([key, ref]) => {
      attachMap.set(key, key);
      reverseMap.set(key, ref.fileKey);
    });

    const mapped =
      mode === "embed"
        ? embeds
            .map((e) => ({
              id: e.id,
              hexColor: /^#[0-9a-fA-F]{6}$/.test(e.color.trim())
                ? e.color.trim()
                : "#c81e2b",
              embed: mapFlexibleEmbedToDiscord(e, attachMap),
            }))
            .filter((item) => !isEmbedEmpty(item.embed))
        : [];

    return { mappedEmbeds: mapped, attachmentReverseMap: reverseMap };
  }, [embeds, mode, uploads]);

  const hasContent = textContent.trim().length > 0;
  const hasAnyOutput = hasContent || mappedEmbeds.length > 0;

  return (
    <div className="overflow-hidden rounded-xl border border-imperial-border bg-discord-bg shadow-imperial">
      {/* Channel Top Header */}
      <div className="flex items-center justify-between border-b border-[#1f2023] bg-[#2b2d31] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <span className="text-discord-muted">#</span>
          <span>{channelLabel.replace(/^#/, "")}</span>
        </div>
        <span className="rounded bg-[#1e1f22] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-discord-muted">
          Live Preview
        </span>
      </div>

      {/* Message Body */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-imperial-crimson ring-1 ring-white/10">
            {validAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={validAvatar}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-white">
                {displayName.charAt(0).toUpperCase() || "I"}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Name + BOT badge + Time */}
            <div className="flex flex-wrap items-center gap-1.5 leading-none">
              <span className="text-[15px] font-semibold text-white">
                {displayName}
              </span>
              <span className="inline-flex items-center rounded bg-discord-blurple px-1.5 py-[2px] text-[10px] font-semibold uppercase tracking-wide text-white">
                BOT
              </span>
              <span className="text-xs text-discord-muted" suppressHydrationWarning>
                Hari ini pukul {currentClock}
              </span>
            </div>

            {/* Active Mention indicator note */}
            {(mentions.allowEveryone ||
              mentions.allowHere ||
              mentions.roleIds.some((r) => r.trim().length > 0)) && (
              <div className="text-[11px] text-[#c9cdfb]/80">
                Mention aktif:{" "}
                {[
                  mentions.allowEveryone ? "@everyone" : null,
                  mentions.allowHere ? "@here" : null,
                  ...mentions.roleIds
                    .filter((r) => r.trim())
                    .map((r) => `Role(${r.trim()})`),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </div>
            )}

            {/* Text Message Content */}
            {hasContent && (
              <div className="text-sm text-discord-text">
                <DiscordMarkdown text={textContent} />
              </div>
            )}

            {/* Empty State */}
            {!hasAnyOutput && (
              <div className="rounded-lg border border-dashed border-white/15 bg-black/15 px-3 py-4 text-xs text-discord-muted">
                Pratinjau pesan Discord akan muncul secara langsung saat Anda mulai menulis.
              </div>
            )}

            {/* Embeds Stack */}
            {mappedEmbeds.length > 0 && (
              <div className="space-y-2 pt-1">
                {mappedEmbeds.map(({ id, hexColor, embed }) => {
                  const thumbSrc = resolvePreviewImageUrl(
                    embed.thumbnail?.url,
                    uploads,
                    attachmentReverseMap
                  );
                  const mainImgSrc = resolvePreviewImageUrl(
                    embed.image?.url,
                    uploads,
                    attachmentReverseMap
                  );

                  return (
                    <div
                      key={id}
                      className="max-w-[520px] rounded-[4px] border-l-4 bg-discord-embed p-3.5 text-sm text-discord-text"
                      style={{ borderLeftColor: hexColor }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          {/* Author */}
                          {embed.author && (
                            <div className="flex items-center gap-2 text-xs font-semibold text-white">
                              {embed.author.icon_url && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={embed.author.icon_url}
                                  alt=""
                                  className="h-5 w-5 rounded-full object-cover"
                                />
                              )}
                              {embed.author.url ? (
                                <a
                                  href={embed.author.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline"
                                >
                                  {embed.author.name}
                                </a>
                              ) : (
                                <span>{embed.author.name}</span>
                              )}
                            </div>
                          )}

                          {/* Title */}
                          {embed.title && (
                            <div className="text-[15px] font-bold leading-snug text-white">
                              {embed.url ? (
                                <a
                                  href={embed.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-discord-link hover:underline"
                                >
                                  {embed.title}
                                </a>
                              ) : (
                                embed.title
                              )}
                            </div>
                          )}

                          {/* Description (termasuk Title 2+ terpetakan) */}
                          {embed.description && (
                            <div className="text-[13.5px] text-discord-text">
                              <DiscordMarkdown text={embed.description} />
                            </div>
                          )}

                          {/* Fields Grid */}
                          {embed.fields && embed.fields.length > 0 && (
                            <div className="grid grid-cols-12 gap-2.5 pt-1">
                              {embed.fields.map((field, fIdx) => (
                                <div
                                  key={`${id}-f-${fIdx}`}
                                  className={
                                    field.inline ? "col-span-12 sm:col-span-4" : "col-span-12"
                                  }
                                >
                                  <div className="mb-0.5 text-xs font-bold text-white">
                                    {field.name}
                                  </div>
                                  <div className="text-[13px] text-discord-text">
                                    <DiscordMarkdown text={field.value} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Thumbnail */}
                        {thumbSrc && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbSrc}
                            alt="Thumbnail preview"
                            className="h-20 w-20 shrink-0 rounded object-cover"
                          />
                        )}
                      </div>

                      {/* Main Image */}
                      {mainImgSrc && (
                        <div className="mt-3 overflow-hidden rounded">
                          {/* eslint-disable-next-line @next/next/no-img-element
                          */}
                          <img
                            src={mainImgSrc}
                            alt="Embed image preview"
                            className="max-h-72 w-full object-cover"
                          />
                        </div>
                      )}

                      {/* Footer & Timestamp */}
                      {(embed.footer || embed.timestamp) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-discord-muted">
                          {embed.footer?.icon_url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={embed.footer.icon_url}
                              alt=""
                              className="h-4 w-4 rounded-full object-cover"
                            />
                          )}
                          {embed.footer?.text && <span>{embed.footer.text}</span>}
                          {embed.footer?.text && embed.timestamp && (
                            <span aria-hidden="true">•</span>
                          )}
                          {embed.timestamp && (
                            <span suppressHydrationWarning>
                              {mounted ? formatPreviewTime(embed.timestamp) : "—"}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
