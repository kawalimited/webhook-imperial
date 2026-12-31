import type { ChannelId, FlexibleEmbed } from "@/types/webhook";

export function createBlockId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getDefaultTemplate(channelId: ChannelId): FlexibleEmbed[] {
  switch (channelId) {
    case "announcement":
      return [
        {
          id: "embed-1",
          color: "#c81e2b",
          blocks: [
            { id: "blk-title-1", type: "title", text: "PENGUMUMAN IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Halo seluruh pejuang **Imperial Hardcore**!\n\nSampaikan informasi penting, pembaruan server, atau pengumuman resmi di bagian ini.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "TANGGAL",
              value: "Isi tanggal pelaksanaan",
              inline: true,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "STATUS",
              value: "Resmi / Aktif",
              inline: true,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Official Announcement",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "rules":
      return [
        {
          id: "embed-1",
          color: "#a81c26",
          blocks: [
            { id: "blk-title-1", type: "title", text: "PERATURAN IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Seluruh anggota **Imperial Hardcore** wajib membaca dan mematuhi peraturan berikut demi kenyamanan bersama.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "1. Hormati Sesama Pemain",
              value: "Dilarang toxic berlebihan, SARA, pelecehan, atau provokasi di chat.",
              inline: false,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "2. Bermain Jujur (No Cheat)",
              value: "Penggunaan X-Ray, Fly, KillAura, duplikasi, atau exploit dilarang keras.",
              inline: false,
            },
            {
              id: "blk-field-3",
              type: "field",
              name: "3. Sanksi Pelanggaran",
              value: "Pelanggaran akan dikenakan sanksi mulai dari peringatan hingga ban permanen.",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Server Rules",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "daftar":
      return [
        {
          id: "embed-1",
          color: "#c9a24b",
          blocks: [
            { id: "blk-title-1", type: "title", text: "PEMBUKAAN PENDAFTARAN" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Pendaftaran anggota baru **Imperial Hardcore** telah dibuka! Pastikan kamu membaca syarat dan alur pendaftaran sebelum mendaftar.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "PERSYARATAN",
              value: "Memiliki akun Discord aktif, menaati aturan server, dan siap bermain hardcore.",
              inline: false,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "STATUS PENDAFTARAN",
              value: "DIBUKA",
              inline: true,
            },
            {
              id: "blk-field-3",
              type: "field",
              name: "TAUTAN",
              value: "Tambahkan link pendaftaran di sini",
              inline: true,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Recruitment",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "ip-server":
      return [
        {
          id: "embed-1",
          color: "#b91c1c",
          blocks: [
            { id: "blk-title-1", type: "title", text: "INFORMASI SERVER" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Gunakan detail koneksi berikut untuk bergabung ke server **Imperial Hardcore**.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "IP SERVER",
              value: "`basic.raehost.com`",
              inline: true,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "PORT",
              value: "`19209`",
              inline: true,
            },
            {
              id: "blk-field-3",
              type: "field",
              name: "EDITION & VERSI",
              value: "Java Edition (sesuaikan versi terbaru)",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Server Info",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "whatsapp":
      return [
        {
          id: "embed-1",
          color: "#22a06b",
          blocks: [
            { id: "blk-title-1", type: "title", text: "KOMUNITAS WHATSAPP IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Bergabunglah ke grup WhatsApp resmi **Imperial Hardcore** untuk info cepat, koordinasi komunitas, dan update harian.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "LINK GRUP",
              value: "Tambahkan tautan undangan grup WhatsApp",
              inline: false,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "CATATAN",
              value: "Jaga etika komunikasi dan hindari spam link.",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • WhatsApp Community",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "tiktok":
      return [
        {
          id: "embed-1",
          color: "#e11d48",
          blocks: [
            { id: "blk-title-1", type: "title", text: "TIKTOK OFFICIAL IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Dukung akun TikTok resmi **Imperial Hardcore**! Jangan lupa like, komentar, dan share konten terbaru kami.",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "KONTEN TERBARU",
              value: "Tambahkan judul atau link video TikTok di sini",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • TikTok Official",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "event-totem":
      return [
        {
          id: "embed-1",
          color: "#d97706",
          blocks: [
            { id: "blk-title-1", type: "title", text: "EVENT TOTEM IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Siapkan perlengkapan terbaikmu dan buktikan ketahananmu dalam **Event Totem Imperial**!",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "JADWAL",
              value: "Isi hari & jam mulai",
              inline: true,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "HADIAH",
              value: "Isi rincian hadiah event",
              inline: true,
            },
            {
              id: "blk-field-3",
              type: "field",
              name: "ATURAN SINGKAT",
              value: "Ikuti arahan panitia di arena dan patuhi peraturan server.",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Event Totem",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];

    case "event-build":
      return [
        {
          id: "embed-1",
          color: "#9333ea",
          blocks: [
            { id: "blk-title-1", type: "title", text: "EVENT BUILD IMPERIAL" },
            {
              id: "blk-desc-1",
              type: "description",
              text: "Wujudkan kreativitas terbaikmu dalam kompetisi arsitektur **Event Build Imperial**!",
            },
            {
              id: "blk-field-1",
              type: "field",
              name: "TEMA BANGUNAN",
              value: "Isi tema build",
              inline: true,
            },
            {
              id: "blk-field-2",
              type: "field",
              name: "BATAS WAKTU",
              value: "Isi tanggal & jam penutupan",
              inline: true,
            },
            {
              id: "blk-field-3",
              type: "field",
              name: "KRITERIA PENILAIAN",
              value: "Kerapian, detail arsitektur, kreativitas, dan kesesuaian tema.",
              inline: false,
            },
            {
              id: "blk-footer-1",
              type: "footer",
              text: "Imperial Hardcore • Event Build",
            },
            { id: "blk-ts-1", type: "timestamp", mode: "now", isoValue: "" },
          ],
        },
      ];
  }
}

export function getDefaultTextTemplate(channelId: ChannelId): string {
  switch (channelId) {
    case "announcement":
      return "**PENGUMUMAN IMPERIAL**\n\nTulis pengumuman resmi untuk komunitas Imperial Hardcore di sini.";
    case "rules":
      return "**PERATURAN IMPERIAL**\n\n1. Hormati sesama pemain.\n2. Dilarang menggunakan cheat atau exploit.";
    case "daftar":
      return "**PEMBUKAAN PENDAFTARAN**\n\nPendaftaran Imperial Hardcore telah dibuka. Segera lengkapi persyaratan Anda.";
    case "ip-server":
      return "**INFORMASI SERVER**\n\nIP: `basic.raehost.com`\nPort: `19209`";
    case "whatsapp":
      return "**KOMUNITAS WHATSAPP IMPERIAL**\n\nBergabung ke grup WhatsApp resmi kami melalui tautan berikut.";
    case "tiktok":
      return "**TIKTOK OFFICIAL IMPERIAL**\n\nTonton konten terbaru Imperial Hardcore di TikTok!";
    case "event-totem":
      return "**EVENT TOTEM IMPERIAL**\n\nBersiaplah untuk mengikuti Event Totem berikutnya!";
    case "event-build":
      return "**EVENT BUILD IMPERIAL**\n\nTunjukkan karya bangunan terbaikmu dalam Event Build!";
  }
}
