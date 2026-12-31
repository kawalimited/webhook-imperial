import type { ChannelConfig, ChannelId } from "@/types/webhook";

export const CHANNELS: readonly ChannelConfig[] = [
  {
    id: "announcement",
    route: "/announcement",
    name: "Announcement",
    title: "ANNOUNCEMENT",
    discordChannel: "#announcement",
    description: "Send announcements directly to the Imperial Discord server.",
    cardDescription: "Pengumuman resmi, pembaruan besar, dan informasi penting server.",
    templateTitle: "PENGUMUMAN IMPERIAL",
    envKey: "WEBHOOK_ANNOUNCEMENT",
    iconName: "megaphone",
    accentColor: "#c81e2b",
  },
  {
    id: "rules",
    route: "/rules",
    name: "Rules",
    title: "RULES",
    discordChannel: "#rules",
    description: "Publish and update official Imperial Hardcore server rules.",
    cardDescription: "Aturan main, etika komunitas, dan ketentuan sanksi server.",
    templateTitle: "PERATURAN IMPERIAL",
    envKey: "WEBHOOK_RULES",
    iconName: "scroll",
    accentColor: "#a81c26",
  },
  {
    id: "daftar",
    route: "/daftar",
    name: "Daftar",
    title: "DAFTAR",
    discordChannel: "#daftar",
    description: "Share registration openings and whitelist instructions.",
    cardDescription: "Pembukaan pendaftaran anggota baru dan panduan whitelist.",
    templateTitle: "PEMBUKAAN PENDAFTARAN",
    envKey: "WEBHOOK_DAFTAR",
    iconName: "clipboard",
    accentColor: "#c9a24b",
  },
  {
    id: "ip-server",
    route: "/ip-server",
    name: "IP Server",
    title: "IP SERVER",
    discordChannel: "#ip-server",
    description: "Distribute server connection details, ports, and version info.",
    cardDescription: "Alamat IP server, port, versi Minecraft, dan status akses.",
    templateTitle: "INFORMASI SERVER",
    envKey: "WEBHOOK_IP_SERVER",
    iconName: "server",
    accentColor: "#b91c1c",
  },
  {
    id: "whatsapp",
    route: "/whatsapp",
    name: "Grup WhatsApp",
    title: "GRUP WHATSAPP",
    discordChannel: "#whatsapp",
    description: "Post official Imperial Hardcore WhatsApp group invitations.",
    cardDescription: "Tautan grup WhatsApp komunitas dan aturan komunikasi.",
    templateTitle: "KOMUNITAS WHATSAPP IMPERIAL",
    envKey: "WEBHOOK_WHATSAPP",
    iconName: "message-circle",
    accentColor: "#22a06b",
  },
  {
    id: "tiktok",
    route: "/tiktok",
    name: "TikTok Official",
    title: "TIKTOK OFFICIAL",
    discordChannel: "#tiktok",
    description: "Promote official TikTok uploads, clips, and live sessions.",
    cardDescription: "Update konten terbaru, klip pilihan, dan jadwal live TikTok.",
    templateTitle: "TIKTOK OFFICIAL IMPERIAL",
    envKey: "WEBHOOK_TIKTOK",
    iconName: "video",
    accentColor: "#e11d48",
  },
  {
    id: "event-totem",
    route: "/event-totem",
    name: "Event Totem",
    title: "EVENT TOTEM",
    discordChannel: "#event-totem",
    description: "Broadcast Event Totem schedules, arenas, and rewards.",
    cardDescription: "Jadwal, syarat peserta, dan hadiah Event Totem Imperial.",
    templateTitle: "EVENT TOTEM IMPERIAL",
    envKey: "WEBHOOK_EVENT_TOTEM",
    iconName: "shield",
    accentColor: "#d97706",
  },
  {
    id: "event-build",
    route: "/event-build",
    name: "Event Build",
    title: "EVENT BUILD",
    discordChannel: "#event-build",
    description: "Announce Event Build themes, judging criteria, and prizes.",
    cardDescription: "Tema bangunan, durasi kompetisi, dan hadiah Event Build.",
    templateTitle: "EVENT BUILD IMPERIAL",
    envKey: "WEBHOOK_EVENT_BUILD",
    iconName: "hammer",
    accentColor: "#9333ea",
  },
] as const;

export const CHANNEL_MAP = new Map<ChannelId, ChannelConfig>(
  CHANNELS.map((channel) => [channel.id, channel])
);

export function getChannelById(id: string): ChannelConfig | undefined {
  return CHANNEL_MAP.get(id as ChannelId);
}

export function isValidChannelId(id: string): id is ChannelId {
  return CHANNEL_MAP.has(id as ChannelId);
}
