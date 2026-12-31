"use client";

import { useState } from "react";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Clock,
  GripVertical,
  Heading,
  Image as ImageIcon,
  LayoutGrid,
  Layers,
  Plus,
  SquareUser,
  TextQuote,
  Trash2,
  UserCheck,
} from "lucide-react";
import { ImageUploadField } from "@/components/ImageUploadField";
import { DISCORD_LIMITS } from "@/lib/discord-mapper";
import { createBlockId } from "@/lib/templates";
import type {
  EmbedBlock,
  EmbedBlockType,
  FlexibleEmbed,
  UploadedImageRef,
} from "@/types/webhook";

interface EmbedBuilderProps {
  embeds: FlexibleEmbed[];
  totalEmbedChars: number;
  uploads: Record<string, UploadedImageRef>;
  onChangeEmbeds: (next: FlexibleEmbed[]) => void;
  onUploadFile: (file: File, onReady: (fileKey: string) => void) => void;
  onRemoveFile: (fileKey: string) => void;
}

const COLOR_PRESETS = [
  { label: "Imperial Red", hex: "#c81e2b" },
  { label: "Dark Crimson", hex: "#7f121a" },
  { label: "Royal Gold", hex: "#c9a24b" },
  { label: "Obsidian", hex: "#2b2d31" },
  { label: "Emerald", hex: "#22a06b" },
  { label: "Amethyst", hex: "#9333ea" },
];

function getBlockMeta(type: EmbedBlockType): { label: string; icon: React.ReactNode } {
  switch (type) {
    case "title":
      return { label: "Title", icon: <Heading className="h-3.5 w-3.5 text-imperial-red" /> };
    case "description":
      return {
        label: "Description",
        icon: <AlignLeft className="h-3.5 w-3.5 text-sky-400" />,
      };
    case "field":
      return {
        label: "Field",
        icon: <LayoutGrid className="h-3.5 w-3.5 text-imperial-gold" />,
      };
    case "author":
      return {
        label: "Author",
        icon: <UserCheck className="h-3.5 w-3.5 text-emerald-400" />,
      };
    case "footer":
      return {
        label: "Footer",
        icon: <TextQuote className="h-3.5 w-3.5 text-imperial-muted" />,
      };
    case "thumbnail":
      return {
        label: "Thumbnail",
        icon: <SquareUser className="h-3.5 w-3.5 text-amber-400" />,
      };
    case "image":
      return {
        label: "Main Image",
        icon: <ImageIcon className="h-3.5 w-3.5 text-rose-400" />,
      };
    case "timestamp":
      return {
        label: "Timestamp",
        icon: <Clock className="h-3.5 w-3.5 text-violet-400" />,
      };
  }
}

function createDefaultBlock(type: EmbedBlockType): EmbedBlock {
  const id = createBlockId(type);
  switch (type) {
    case "title":
      return { id, type: "title", text: "" };
    case "description":
      return { id, type: "description", text: "" };
    case "field":
      return { id, type: "field", name: "", value: "", inline: false };
    case "author":
      return { id, type: "author", name: "", url: "", iconUrl: "" };
    case "footer":
      return { id, type: "footer", text: "", iconUrl: "" };
    case "thumbnail":
      return { id, type: "thumbnail", source: "upload", url: "" };
    case "image":
      return { id, type: "image", source: "upload", url: "" };
    case "timestamp":
      return { id, type: "timestamp", mode: "now", isoValue: "" };
  }
}

export function EmbedBuilder({
  embeds,
  totalEmbedChars,
  uploads,
  onChangeEmbeds,
  onUploadFile,
  onRemoveFile,
}: EmbedBuilderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragBlockId, setDragBlockId] = useState<string | null>(null);
  const [dragOverBlockId, setDragOverBlockId] = useState<string | null>(null);
  const [collapsedBlocks, setCollapsedBlocks] = useState<Record<string, boolean>>({});

  const safeIndex = Math.min(activeIndex, Math.max(0, embeds.length - 1));
  const currentEmbed = embeds[safeIndex];

  function updateEmbed(index: number, updater: (e: FlexibleEmbed) => FlexibleEmbed) {
    onChangeEmbeds(embeds.map((e, i) => (i === index ? updater(e) : e)));
  }

  function addEmbed() {
    if (embeds.length >= DISCORD_LIMITS.MAX_EMBEDS) return;
    const next: FlexibleEmbed = {
      id: createBlockId("embed"),
      color: "#c81e2b",
      blocks: [
        { id: createBlockId("title"), type: "title", text: `JUDUL EMBED ${embeds.length + 1}` },
        { id: createBlockId("desc"), type: "description", text: "" },
      ],
    };
    onChangeEmbeds([...embeds, next]);
    setActiveIndex(embeds.length);
  }

  function removeEmbed(index: number) {
    if (embeds.length <= 1) return;
    const target = embeds[index];
    // Bersihkan fileKey lokal bila blok gambar ikut terhapus
    target.blocks.forEach((b) => {
      if ((b.type === "image" || b.type === "thumbnail") && b.fileKey) {
        onRemoveFile(b.fileKey);
      }
    });
    const next = embeds.filter((_, i) => i !== index);
    onChangeEmbeds(next);
    setActiveIndex(Math.max(0, Math.min(safeIndex, next.length - 1)));
  }

  function addBlock(type: EmbedBlockType) {
    if (!currentEmbed) return;
    const newBlock = createDefaultBlock(type);
    updateEmbed(safeIndex, (e) => ({
      ...e,
      blocks: [...e.blocks, newBlock],
    }));
  }

  function updateBlock(blockId: string, updater: (b: EmbedBlock) => EmbedBlock) {
    updateEmbed(safeIndex, (e) => ({
      ...e,
      blocks: e.blocks.map((b) => (b.id === blockId ? updater(b) : b)),
    }));
  }

  function removeBlock(blockId: string) {
    const target = currentEmbed?.blocks.find((b) => b.id === blockId);
    if (target && (target.type === "image" || target.type === "thumbnail") && target.fileKey) {
      onRemoveFile(target.fileKey);
    }
    updateEmbed(safeIndex, (e) => ({
      ...e,
      blocks: e.blocks.filter((b) => b.id !== blockId),
    }));
  }

  function moveBlock(fromIndex: number, toIndex: number) {
    if (!currentEmbed) return;
    if (toIndex < 0 || toIndex >= currentEmbed.blocks.length || fromIndex === toIndex) {
      return;
    }
    const nextBlocks = [...currentEmbed.blocks];
    const [moved] = nextBlocks.splice(fromIndex, 1);
    nextBlocks.splice(toIndex, 0, moved);
    updateEmbed(safeIndex, (e) => ({ ...e, blocks: nextBlocks }));
  }

  function handleDrop(targetBlockId: string) {
    if (!currentEmbed || !dragBlockId || dragBlockId === targetBlockId) {
      setDragBlockId(null);
      setDragOverBlockId(null);
      return;
    }
    const fromIdx = currentEmbed.blocks.findIndex((b) => b.id === dragBlockId);
    const toIdx = currentEmbed.blocks.findIndex((b) => b.id === targetBlockId);
    moveBlock(fromIdx, toIdx);
    setDragBlockId(null);
    setDragOverBlockId(null);
  }

  function toggleCollapse(blockId: string) {
    setCollapsedBlocks((prev) => ({ ...prev, [blockId]: !prev[blockId] }));
  }

  const budgetPercent = Math.min(
    100,
    Math.round((totalEmbedChars / DISCORD_LIMITS.MAX_TOTAL_EMBED_CHARS) * 100)
  );
  const overBudget = totalEmbedChars > DISCORD_LIMITS.MAX_TOTAL_EMBED_CHARS;

  let titleCountSoFar = 0;

  return (
    <div className="space-y-4">
      {/* Embed Tabs & Budget */}
      <div className="space-y-3 rounded-xl border border-imperial-border bg-imperial-bg/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Layers className="h-4 w-4 text-imperial-red" />
            <span>
              Embed ({embeds.length}/{DISCORD_LIMITS.MAX_EMBEDS})
            </span>
          </div>
          <button
            type="button"
            onClick={addEmbed}
            disabled={embeds.length >= DISCORD_LIMITS.MAX_EMBEDS}
            className="inline-flex items-center gap-1.5 rounded-lg bg-imperial-red px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-imperial-red-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            ADD EMBED
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {embeds.map((embed, idx) => {
            const active = idx === safeIndex;
            return (
              <div
                key={embed.id}
                className={`inline-flex items-center overflow-hidden rounded-lg border text-xs transition-colors ${
                  active
                    ? "border-imperial-red bg-imperial-red/15 text-white"
                    : "border-imperial-border bg-imperial-panel text-imperial-muted hover:border-imperial-border-light hover:text-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/20"
                    style={{ backgroundColor: embed.color }}
                  />
                  Embed {idx + 1}
                </button>
                {embeds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmbed(idx)}
                    className="border-l border-white/10 px-2 py-1.5 text-imperial-dim hover:bg-imperial-red/20 hover:text-red-300"
                    aria-label={`Hapus Embed ${idx + 1}`}
                    title={`Hapus Embed ${idx + 1}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Global 6000-character budget */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-imperial-dim">Total Karakter Gabungan Embed</span>
            <span className={overBudget ? "font-semibold text-red-400" : "text-imperial-muted"}>
              {totalEmbedChars} / {DISCORD_LIMITS.MAX_TOTAL_EMBED_CHARS}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-imperial-panel">
            <div
              className={`h-full transition-all ${
                overBudget
                  ? "bg-red-500"
                  : budgetPercent > 80
                  ? "bg-amber-500"
                  : "bg-imperial-red"
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Embed Editor */}
      {currentEmbed && (
        <div className="space-y-4">
          {/* Color Picker */}
          <div className="rounded-xl border border-imperial-border bg-imperial-bg/70 p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                Warna Garis Embed {safeIndex + 1}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={
                    /^#[0-9a-fA-F]{6}$/.test(currentEmbed.color)
                      ? currentEmbed.color
                      : "#c81e2b"
                  }
                  onChange={(e) =>
                    updateEmbed(safeIndex, (em) => ({ ...em, color: e.target.value }))
                  }
                  className="h-7 w-9 cursor-pointer rounded border border-imperial-border bg-transparent p-0.5"
                  aria-label="Pilih warna embed"
                />
                <input
                  type="text"
                  value={currentEmbed.color}
                  onChange={(e) =>
                    updateEmbed(safeIndex, (em) => ({ ...em, color: e.target.value }))
                  }
                  className="w-24 rounded-md border border-imperial-border bg-imperial-panel px-2 py-1 font-mono text-xs text-white focus:border-imperial-red focus:outline-none"
                  placeholder="#c81e2b"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() =>
                    updateEmbed(safeIndex, (em) => ({ ...em, color: preset.hex }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition-colors ${
                    currentEmbed.color.toLowerCase() === preset.hex.toLowerCase()
                      ? "border-imperial-red bg-imperial-red/15 text-white"
                      : "border-imperial-border bg-imperial-panel text-imperial-muted hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Add Element Toolbar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-imperial-muted">
                Tambah Elemen ke Embed {safeIndex + 1}
              </span>
              <span className="text-[11px] text-imperial-dim">
                Seret atau gunakan panah untuk mengatur urutan
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addBlock("title")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-imperial-red/40 bg-imperial-red/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-imperial-red/25"
              >
                <Plus className="h-3.5 w-3.5" />
                ADD TITLE
              </button>
              <button
                type="button"
                onClick={() => addBlock("description")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-imperial-red/40 bg-imperial-red/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-imperial-red/25"
              >
                <Plus className="h-3.5 w-3.5" />
                ADD DESCRIPTION
              </button>
              <button
                type="button"
                onClick={() => addBlock("field")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-imperial-red/40 bg-imperial-red/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-imperial-red/25"
              >
                <Plus className="h-3.5 w-3.5" />
                ADD FIELD
              </button>

              <button
                type="button"
                onClick={() => addBlock("author")}
                className="imperial-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Author
              </button>
              <button
                type="button"
                onClick={() => addBlock("footer")}
                className="imperial-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <TextQuote className="h-3.5 w-3.5" />
                Footer
              </button>
              <button
                type="button"
                onClick={() => addBlock("thumbnail")}
                className="imperial-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <SquareUser className="h-3.5 w-3.5" />
                Thumbnail
              </button>
              <button
                type="button"
                onClick={() => addBlock("image")}
                className="imperial-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Main Image
              </button>
              <button
                type="button"
                onClick={() => addBlock("timestamp")}
                className="imperial-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <Clock className="h-3.5 w-3.5" />
                Timestamp
              </button>
            </div>
          </div>

          {/* Blocks Stack */}
          <div className="space-y-3">
            {currentEmbed.blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-imperial-border-light bg-imperial-bg/50 px-4 py-8 text-center text-xs text-imperial-dim">
                Belum ada elemen di Embed {safeIndex + 1}. Gunakan tombol di atas untuk menambahkan Title, Description, Field, atau Gambar.
              </div>
            ) : (
              currentEmbed.blocks.map((block, bIdx) => {
                const meta = getBlockMeta(block.type);
                const isCollapsed = Boolean(collapsedBlocks[block.id]);
                const isDragOver = dragOverBlockId === block.id && dragBlockId !== block.id;

                let titleOrderLabel = "";
                if (block.type === "title") {
                  titleCountSoFar += 1;
                  titleOrderLabel =
                    titleCountSoFar === 1
                      ? " (Title Utama)"
                      : ` (Sub-heading #${titleCountSoFar})`;
                }

                return (
                  <div
                    key={block.id}
                    draggable
                    onDragStart={() => setDragBlockId(block.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverBlockId(block.id);
                    }}
                    onDragLeave={() => setDragOverBlockId(null)}
                    onDrop={() => handleDrop(block.id)}
                    onDragEnd={() => {
                      setDragBlockId(null);
                      setDragOverBlockId(null);
                    }}
                    className={`rounded-xl border bg-imperial-panel transition-colors ${
                      isDragOver
                        ? "border-imperial-red ring-1 ring-imperial-red/40"
                        : "border-imperial-border"
                    }`}
                  >
                    {/* Block Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-imperial-border/80 px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="cursor-grab text-imperial-dim hover:text-white active:cursor-grabbing"
                          title="Seret untuk mengatur urutan"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        {meta.icon}
                        <span className="truncate text-xs font-semibold text-white">
                          {meta.label}
                          <span className="font-normal text-imperial-dim">
                            {titleOrderLabel}
                          </span>
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(bIdx, bIdx - 1)}
                          disabled={bIdx === 0}
                          className="rounded p-1 text-imperial-muted hover:bg-imperial-elevated hover:text-white disabled:opacity-30"
                          title="Geser ke atas"
                          aria-label="Geser ke atas"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(bIdx, bIdx + 1)}
                          disabled={bIdx === currentEmbed.blocks.length - 1}
                          className="rounded p-1 text-imperial-muted hover:bg-imperial-elevated hover:text-white disabled:opacity-30"
                          title="Geser ke bawah"
                          aria-label="Geser ke bawah"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCollapse(block.id)}
                          className="rounded px-2 py-1 text-[11px] font-medium text-imperial-muted hover:bg-imperial-elevated hover:text-white"
                        >
                          {isCollapsed ? "Edit" : "Tutup"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          className="rounded p-1 text-imperial-dim hover:bg-imperial-red/20 hover:text-red-300"
                          title="Hapus elemen"
                          aria-label="Hapus elemen"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Block Body */}
                    {!isCollapsed && (
                      <div className="p-3.5 space-y-2.5">
                        {block.type === "title" && (
                          <>
                            <input
                              type="text"
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "title" ? { ...b, text: e.target.value } : b
                                )
                              }
                              placeholder="Tulis judul section..."
                              className="imperial-input font-semibold"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="url"
                                value={block.url || ""}
                                onChange={(e) =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "title" ? { ...b, url: e.target.value } : b
                                  )
                                }
                                placeholder="URL tautan opsional (https://...)"
                                className="imperial-input py-1.5 text-xs"
                              />
                              <span className="shrink-0 text-[11px] text-imperial-dim">
                                {block.text.length}/{DISCORD_LIMITS.MAX_TITLE}
                              </span>
                            </div>
                          </>
                        )}

                        {block.type === "description" && (
                          <>
                            <textarea
                              rows={3}
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "description"
                                    ? { ...b, text: e.target.value }
                                    : b
                                )
                              }
                              placeholder="Tulis isi deskripsi (mendukung Discord Markdown: **bold**, *italic*, __underline__, ~~strike~~, `code`, [link](https://...))..."
                              className="imperial-input resize-y"
                            />
                            <div className="flex justify-end text-[11px] text-imperial-dim">
                              {block.text.length} karakter
                            </div>
                          </>
                        )}

                        {block.type === "field" && (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                              <div className="sm:col-span-2">
                                <input
                                  type="text"
                                  value={block.name}
                                  onChange={(e) =>
                                    updateBlock(block.id, (b) =>
                                      b.type === "field"
                                        ? { ...b, name: e.target.value }
                                        : b
                                    )
                                  }
                                  placeholder="Nama Field (contoh: IP SERVER)"
                                  className="imperial-input"
                                />
                              </div>
                              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-imperial-border bg-imperial-bg px-3 py-2 text-xs text-imperial-text">
                                <input
                                  type="checkbox"
                                  checked={block.inline}
                                  onChange={(e) =>
                                    updateBlock(block.id, (b) =>
                                      b.type === "field"
                                        ? { ...b, inline: e.target.checked }
                                        : b
                                    )
                                  }
                                  className="h-4 w-4 rounded accent-imperial-red"
                                />
                                Inline (sejajar)
                              </label>
                            </div>
                            <textarea
                              rows={2}
                              value={block.value}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "field"
                                    ? { ...b, value: e.target.value }
                                    : b
                                )
                              }
                              placeholder="Isi Field..."
                              className="imperial-input resize-y"
                            />
                            <div className="flex justify-between text-[11px] text-imperial-dim">
                              <span>
                                Name: {block.name.length}/{DISCORD_LIMITS.MAX_FIELD_NAME}
                              </span>
                              <span>
                                Value: {block.value.length}/{DISCORD_LIMITS.MAX_FIELD_VALUE}
                              </span>
                            </div>
                          </div>
                        )}

                        {block.type === "author" && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={block.name}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "author"
                                    ? { ...b, name: e.target.value }
                                    : b
                                )
                              }
                              placeholder="Nama Author"
                              className="imperial-input"
                            />
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="url"
                                value={block.url || ""}
                                onChange={(e) =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "author"
                                      ? { ...b, url: e.target.value }
                                      : b
                                  )
                                }
                                placeholder="Author URL (opsional)"
                                className="imperial-input text-xs"
                              />
                              <input
                                type="url"
                                value={block.iconUrl || ""}
                                onChange={(e) =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "author"
                                      ? { ...b, iconUrl: e.target.value }
                                      : b
                                  )
                                }
                                placeholder="Author Icon URL (opsional)"
                                className="imperial-input text-xs"
                              />
                            </div>
                          </div>
                        )}

                        {block.type === "footer" && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={block.text}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "footer"
                                    ? { ...b, text: e.target.value }
                                    : b
                                )
                              }
                              placeholder="Teks Footer"
                              className="imperial-input"
                            />
                            <input
                              type="url"
                              value={block.iconUrl || ""}
                              onChange={(e) =>
                                updateBlock(block.id, (b) =>
                                  b.type === "footer"
                                    ? { ...b, iconUrl: e.target.value }
                                    : b
                                )
                              }
                              placeholder="Footer Icon URL (opsional)"
                              className="imperial-input text-xs"
                            />
                          </div>
                        )}

                        {(block.type === "thumbnail" || block.type === "image") && (
                          <ImageUploadField
                            label={
                              block.type === "image"
                                ? "Main Embed Image"
                                : "Embed Thumbnail"
                            }
                            source={block.source}
                            url={block.url}
                            fileKey={block.fileKey}
                            uploads={uploads}
                            onChangeSource={(source) =>
                              updateBlock(block.id, (b) =>
                                b.type === "image" || b.type === "thumbnail"
                                  ? { ...b, source }
                                  : b
                              )
                            }
                            onChangeUrl={(url) =>
                              updateBlock(block.id, (b) =>
                                b.type === "image" || b.type === "thumbnail"
                                  ? { ...b, url }
                                  : b
                              )
                            }
                            onUploadFile={(file) => {
                              onUploadFile(file, (newFileKey) => {
                                if (block.fileKey) onRemoveFile(block.fileKey);
                                updateBlock(block.id, (b) =>
                                  b.type === "image" || b.type === "thumbnail"
                                    ? { ...b, source: "upload", fileKey: newFileKey }
                                    : b
                                );
                              });
                            }}
                            onRemoveFile={(fk) => {
                              onRemoveFile(fk);
                              updateBlock(block.id, (b) =>
                                b.type === "image" || b.type === "thumbnail"
                                  ? { ...b, fileKey: undefined }
                                  : b
                              );
                            }}
                          />
                        )}

                        {block.type === "timestamp" && (
                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <label className="inline-flex cursor-pointer items-center gap-2 text-white">
                              <input
                                type="radio"
                                name={`ts-${block.id}`}
                                checked={block.mode === "now"}
                                onChange={() =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "timestamp"
                                      ? { ...b, mode: "now" }
                                      : b
                                  )
                                }
                                className="accent-imperial-red"
                              />
                              Waktu Saat Ini
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-2 text-white">
                              <input
                                type="radio"
                                name={`ts-${block.id}`}
                                checked={block.mode === "custom"}
                                onChange={() =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "timestamp"
                                      ? {
                                          ...b,
                                          mode: "custom",
                                          isoValue:
                                            b.isoValue ||
                                            new Date().toISOString().slice(0, 16),
                                        }
                                      : b
                                  )
                                }
                                className="accent-imperial-red"
                              />
                              Kustom
                            </label>
                            {block.mode === "custom" && (
                              <input
                                type="datetime-local"
                                value={block.isoValue}
                                onChange={(e) =>
                                  updateBlock(block.id, (b) =>
                                    b.type === "timestamp"
                                      ? { ...b, isoValue: e.target.value }
                                      : b
                                  )
                                }
                                className="imperial-input w-auto py-1.5 text-xs"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <p className="text-[11px] text-imperial-dim">
            Catatan pemetaan Discord API: Title pertama dipetakan ke properti resmi{" "}
            <code>embed.title</code>. Title tambahan otomatis disusun berurutan sebagai sub-heading tebal di dalam deskripsi sehingga tetap 100% valid di Discord.
          </p>
        </div>
      )}
    </div>
  );
}
