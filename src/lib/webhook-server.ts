import { CHANNELS, getChannelById } from "@/lib/channels";
import type {
  ChannelId,
  DiscordWebhookPayload,
  PublicChannelInfo,
  WebhookStatus,
} from "@/types/webhook";

export function isChannelWebhookConfigured(channelId: ChannelId): boolean {
  const config = getChannelById(channelId);
  if (!config) return false;
  const url = process.env[config.envKey];
  return Boolean(url && url.trim().length > 0);
}

export function getAllChannelsPublicStatus(): PublicChannelInfo[] {
  return CHANNELS.map(({ envKey, ...rest }) => {
    const raw = process.env[envKey];
    const status: WebhookStatus =
      raw && raw.trim().length > 0 ? "CONFIGURED" : "NOT CONFIGURED";
    return {
      ...rest,
      status,
    };
  });
}

function getWebhookUrlServerOnly(channelId: ChannelId): string | null {
  const config = getChannelById(channelId);
  if (!config) return null;
  const raw = process.env[config.envKey]?.trim();
  if (!raw) return null;

  // Pastikan URL berasal dari domain resmi Discord Webhook
  try {
    const parsed = new URL(raw);
    const allowedHosts = new Set([
      "discord.com",
      "www.discord.com",
      "discordapp.com",
      "canary.discord.com",
      "ptb.discord.com",
    ]);
    if (
      parsed.protocol !== "https:" ||
      !allowedHosts.has(parsed.hostname) ||
      !parsed.pathname.startsWith("/api/webhooks/")
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export interface SendToDiscordResult {
  ok: boolean;
  status: number;
  message: string;
  retryAfterSeconds?: number;
}

export interface PreparedAttachment {
  filename: string;
  buffer: Buffer;
  mimeType: string;
}

export function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  switch (mimeType) {
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/gif": {
      const head = buffer.subarray(0, 6).toString("ascii");
      return head === "GIF87a" || head === "GIF89a";
    }
    case "image/webp": {
      const riff = buffer.subarray(0, 4).toString("ascii");
      const webp = buffer.subarray(8, 12).toString("ascii");
      return riff === "RIFF" && webp === "WEBP";
    }
    default:
      return false;
  }
}

export async function sendWebhookToDiscord(
  channelId: ChannelId,
  payload: DiscordWebhookPayload,
  attachments: PreparedAttachment[]
): Promise<SendToDiscordResult> {
  const webhookUrl = getWebhookUrlServerOnly(channelId);
  if (!webhookUrl) {
    return {
      ok: false,
      status: 503,
      message:
        "Webhook untuk channel ini belum dikonfigurasi (NOT CONFIGURED) atau format URL di Environment Variables tidak valid.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    let response: Response;

    if (attachments.length > 0) {
      const formData = new FormData();
      formData.append("payload_json", JSON.stringify(payload));
      attachments.forEach((file, index) => {
        const blob = new Blob([new Uint8Array(file.buffer)], {
          type: file.mimeType,
        });
        formData.append(`files[${index}]`, blob, file.filename);
      });

      response = await fetch(webhookUrl, {
        method: "POST",
        body: formData,
        signal: controller.signal,
        cache: "no-store",
      });
    } else {
      response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
        cache: "no-store",
      });
    }

    if (response.ok) {
      return {
        ok: true,
        status: response.status,
        message: "Pesan berhasil dikirim dan dikonfirmasi oleh Discord.",
      };
    }

    if (response.status === 429) {
      const retryHeader = response.headers.get("retry-after");
      const retryAfter = retryHeader ? Math.ceil(Number(retryHeader)) : undefined;
      return {
        ok: false,
        status: 429,
        retryAfterSeconds: Number.isFinite(retryAfter) ? retryAfter : undefined,
        message: retryAfter
          ? `Discord rate limit tercapai. Tunggu sekitar ${retryAfter} detik sebelum mengirim ulang.`
          : "Discord rate limit tercapai. Tunggu beberapa saat sebelum mencoba lagi.",
      };
    }

    if (response.status === 404 || response.status === 401) {
      return {
        ok: false,
        status: response.status,
        message:
          "Discord menolak webhook ini (URL tidak ditemukan atau sudah dihapus). Periksa Environment Variable channel terkait di Vercel.",
      };
    }

    if (response.status === 400) {
      return {
        ok: false,
        status: 400,
        message:
          "Format pesan ditolak oleh Discord API. Periksa panjang teks, URL gambar, dan ukuran file.",
      };
    }

    return {
      ok: false,
      status: response.status,
      message: `Gagal mengirim pesan ke Discord (HTTP ${response.status}).`,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        status: 504,
        message:
          "Koneksi ke Discord timeout (12 detik). Tidak dilakukan retry otomatis untuk mencegah pesan duplikat.",
      };
    }
    return {
      ok: false,
      status: 502,
      message: "Terjadi gangguan jaringan saat menghubungi Discord API.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
