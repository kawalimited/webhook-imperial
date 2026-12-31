import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionFromRequest, verifyCsrfOrigin } from "@/lib/auth";
import { isValidChannelId } from "@/lib/channels";
import {
  DISCORD_LIMITS,
  buildDiscordWebhookPayload,
  validateComposerPayload,
} from "@/lib/discord-mapper";
import {
  sendWebhookToDiscord,
  verifyImageMagicBytes,
  type PreparedAttachment,
} from "@/lib/webhook-server";
import type { ComposerPayload } from "@/types/webhook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 18 * 1024 * 1024; // 18 MB batas aman total multipart

const blockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("title"),
    text: z.string().max(1000),
    url: z.string().max(1000).optional(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("description"),
    text: z.string().max(5000),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("field"),
    name: z.string().max(500),
    value: z.string().max(2000),
    inline: z.boolean(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("author"),
    name: z.string().max(500),
    url: z.string().max(1000).optional(),
    iconUrl: z.string().max(1000).optional(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("footer"),
    text: z.string().max(2500),
    iconUrl: z.string().max(1000).optional(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("thumbnail"),
    source: z.enum(["upload", "url"]),
    url: z.string().max(1000),
    fileKey: z.string().max(80).optional(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("image"),
    source: z.enum(["upload", "url"]),
    url: z.string().max(1000),
    fileKey: z.string().max(80).optional(),
  }),
  z.object({
    id: z.string().min(1).max(64),
    type: z.literal("timestamp"),
    mode: z.enum(["now", "custom"]),
    isoValue: z.string().max(64),
  }),
]);

const composerSchema = z.object({
  channelId: z.string().refine(isValidChannelId, "Channel ID tidak valid."),
  mode: z.enum(["text", "embed"]),
  username: z.string().max(120),
  avatarUrl: z.string().max(1000),
  textContent: z.string().max(2500),
  embeds: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        color: z.string().max(16),
        blocks: z.array(blockSchema).max(60),
      })
    )
    .max(DISCORD_LIMITS.MAX_EMBEDS),
  mentions: z.object({
    allowEveryone: z.boolean(),
    allowHere: z.boolean(),
    roleIds: z.array(z.string().max(32)).max(20),
  }),
});

function sanitizeFilename(raw: string, index: number, mimeType: string): string {
  const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const ext = extMap[mimeType] || "png";
  const base = raw
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 32);
  return `${base || "imperial"}_${index}.${ext}`;
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { error: "Permintaan ditolak (invalid origin)." },
      { status: 403 }
    );
  }

  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: "Sesi admin tidak valid atau telah berakhir. Silakan login kembali." },
      { status: 401 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { error: "Ukuran total payload melebihi batas maksimum (18 MB)." },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Gagal membaca data formulir. Pastikan format multipart/form-data." },
      { status: 400 }
    );
  }

  const rawPayload = formData.get("payload");
  if (typeof rawPayload !== "string" || !rawPayload.trim()) {
    return NextResponse.json(
      { error: "Data payload pesan tidak ditemukan." },
      { status: 400 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawPayload);
  } catch {
    return NextResponse.json(
      { error: "JSON payload tidak valid." },
      { status: 400 }
    );
  }

  const parsed = composerSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Struktur pesan tidak sesuai spesifikasi.",
      },
      { status: 400 }
    );
  }

  const payload = parsed.data as ComposerPayload;

  // Proses upload gambar (in-memory, tanpa penyimpanan eksternal / file sementara)
  const attachments: PreparedAttachment[] = [];
  const attachmentMap = new Map<string, string>();
  let fileIndex = 0;

  for (const [key, value] of Array.from(formData.entries())) {
    if (!key.startsWith("file:")) continue;
    const fileKey = key.slice(5);
    if (!(value instanceof File)) continue;

    if (!DISCORD_LIMITS.ALLOWED_IMAGE_TYPES.has(value.type)) {
      return NextResponse.json(
        {
          error: `Tipe file "${value.name}" tidak didukung. Gunakan PNG, JPG, WEBP, atau GIF.`,
        },
        { status: 400 }
      );
    }

    if (value.size === 0 || value.size > DISCORD_LIMITS.MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: `Ukuran file "${value.name}" melebihi batas 8 MB atau file kosong.`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await value.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!verifyImageMagicBytes(buffer, value.type)) {
      return NextResponse.json(
        {
          error: `File "${value.name}" tampak rusak atau bukan gambar valid.`,
        },
        { status: 400 }
      );
    }

    fileIndex += 1;
    const safeName = sanitizeFilename(value.name, fileIndex, value.type);
    attachments.push({
      filename: safeName,
      buffer,
      mimeType: value.type,
    });
    attachmentMap.set(fileKey, safeName);
  }

  // Validasi batas Discord API sebelum dikirim
  const { issues } = validateComposerPayload(payload, attachmentMap);
  if (issues.length > 0) {
    return NextResponse.json(
      {
        error: issues[0].message,
        issues,
      },
      { status: 400 }
    );
  }

  const discordPayload = buildDiscordWebhookPayload(payload, attachmentMap);
  const result = await sendWebhookToDiscord(
    payload.channelId,
    discordPayload,
    attachments
  );

  // Buffer in-memory otomatis dibersihkan oleh GC setelah response selesai
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.message,
        retryAfterSeconds: result.retryAfterSeconds,
      },
      { status: result.status }
    );
  }

  return NextResponse.json({
    ok: true,
    message: result.message,
  });
}
