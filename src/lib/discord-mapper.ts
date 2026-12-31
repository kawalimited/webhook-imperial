import type {
  ComposerPayload,
  DiscordEmbed,
  DiscordWebhookPayload,
  FlexibleEmbed,
  MentionSettings,
  ValidationIssue,
} from "@/types/webhook";

export const DISCORD_LIMITS = {
  MAX_CONTENT: 2000,
  MAX_USERNAME: 80,
  MAX_EMBEDS: 10,
  MAX_TOTAL_EMBED_CHARS: 6000,
  MAX_TITLE: 256,
  MAX_DESCRIPTION: 4096,
  MAX_FIELDS_PER_EMBED: 25,
  MAX_FIELD_NAME: 256,
  MAX_FIELD_VALUE: 1024,
  MAX_FOOTER_TEXT: 2048,
  MAX_AUTHOR_NAME: 256,
  MAX_FILE_SIZE_BYTES: 8 * 1024 * 1024, // 8 MB aman untuk Discord webhook
  ALLOWED_IMAGE_TYPES: new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
  ]),
};

export function hexToDecimalColor(hex: string): number {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return 0xc81e2b; // Imperial Red default
  }
  return parseInt(cleaned, 16);
}

export function isValidHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidSnowflake(id: string): boolean {
  return /^\d{17,20}$/.test(id.trim());
}

export function buildAllowedMentions(mentions: MentionSettings): {
  parse: Array<"everyone">;
  roles: string[];
  users: string[];
} {
  const validRoles = Array.from(
    new Set(mentions.roleIds.map((r) => r.trim()).filter(isValidSnowflake))
  );
  return {
    parse: mentions.allowEveryone || mentions.allowHere ? ["everyone"] : [],
    roles: validRoles,
    users: [],
  };
}

/**
 * Menghasilkan prefix mention otomatis yang dipilih admin (opsional ditampilkan di content).
 * Jika admin sudah menuliskannya di dalam pesan, tidak diduplikasi.
 */
export function countEmbedCharacters(embed: DiscordEmbed): number {
  let total = 0;
  if (embed.title) total += embed.title.length;
  if (embed.description) total += embed.description.length;
  if (embed.footer?.text) total += embed.footer.text.length;
  if (embed.author?.name) total += embed.author.name.length;
  if (embed.fields) {
    for (const f of embed.fields) {
      total += f.name.length + f.value.length;
    }
  }
  return total;
}

/**
 * Pemetaan Flexible Embed Builder → struktur Discord Embed API yang 100% valid.
 * - Title pertama → `embed.title` (maks 256 karakter).
 * - Title ke-2 dst → dipetakan ke dalam `description` sebagai heading Markdown bold (`**...**`)
 *   sesuai urutan blok yang disusun admin.
 * - Beberapa block `description` digabung dengan pemisah `\n\n` sambil menjaga urutan.
 * - Field dipetakan ke `embed.fields` (maks 25).
 * - Author, Footer, Thumbnail, Image, Timestamp dipetakan ke properti resmi Discord.
 */
export function mapFlexibleEmbedToDiscord(
  flexible: FlexibleEmbed,
  attachmentMap?: Map<string, string>
): DiscordEmbed {
  const result: DiscordEmbed = {
    color: hexToDecimalColor(flexible.color),
  };

  let primaryTitleSet = false;
  const descriptionParts: string[] = [];
  const fields: Array<{ name: string; value: string; inline?: boolean }> = [];

  for (const block of flexible.blocks) {
    switch (block.type) {
      case "title": {
        const text = block.text.trim();
        if (!text) break;
        if (!primaryTitleSet) {
          result.title = text;
          primaryTitleSet = true;
          if (block.url && isValidHttpUrl(block.url)) {
            result.url = block.url.trim();
          }
        } else {
          // Title tambahan disusun ke dalam description secara berurutan
          const heading = block.url && isValidHttpUrl(block.url)
            ? `**[${text}](${block.url.trim()})**`
            : `**${text}**`;
          descriptionParts.push(heading);
        }
        break;
      }

      case "description": {
        const text = block.text.trim();
        if (!text) break;
        descriptionParts.push(text);
        break;
      }

      case "field": {
        const name = block.name.trim();
        const value = block.value.trim();
        if (!name && !value) break;
        fields.push({
          name: name || "\u200b",
          value: value || "\u200b",
          inline: Boolean(block.inline),
        });
        break;
      }

      case "author": {
        const name = block.name.trim();
        if (!name) break;
        result.author = {
          name,
          ...(block.url && isValidHttpUrl(block.url) ? { url: block.url.trim() } : {}),
          ...(block.iconUrl && isValidHttpUrl(block.iconUrl)
            ? { icon_url: block.iconUrl.trim() }
            : {}),
        };
        break;
      }

      case "footer": {
        const text = block.text.trim();
        if (!text) break;
        result.footer = {
          text,
          ...(block.iconUrl && isValidHttpUrl(block.iconUrl)
            ? { icon_url: block.iconUrl.trim() }
            : {}),
        };
        break;
      }

      case "thumbnail": {
        if (block.source === "upload" && block.fileKey) {
          const attachedName = attachmentMap?.get(block.fileKey);
          if (attachedName) {
            result.thumbnail = { url: `attachment://${attachedName}` };
          }
        } else if (block.url && isValidHttpUrl(block.url)) {
          result.thumbnail = { url: block.url.trim() };
        }
        break;
      }

      case "image": {
        if (block.source === "upload" && block.fileKey) {
          const attachedName = attachmentMap?.get(block.fileKey);
          if (attachedName) {
            result.image = { url: `attachment://${attachedName}` };
          }
        } else if (block.url && isValidHttpUrl(block.url)) {
          result.image = { url: block.url.trim() };
        }
        break;
      }

      case "timestamp": {
        if (block.mode === "now") {
          result.timestamp = new Date().toISOString();
        } else if (block.isoValue) {
          const d = new Date(block.isoValue);
          if (!Number.isNaN(d.getTime())) {
            result.timestamp = d.toISOString();
          }
        }
        break;
      }
    }
  }

  if (descriptionParts.length > 0) {
    result.description = descriptionParts.join("\n\n");
  }
  if (fields.length > 0) {
    result.fields = fields;
  }

  return result;
}

export function isEmbedEmpty(embed: DiscordEmbed): boolean {
  return (
    !embed.title &&
    !embed.description &&
    (!embed.fields || embed.fields.length === 0) &&
    !embed.author &&
    !embed.footer &&
    !embed.thumbnail &&
    !embed.image
  );
}

export function validateComposerPayload(
  payload: ComposerPayload,
  attachmentMap?: Map<string, string>
): { issues: ValidationIssue[]; totalEmbedChars: number; mappedEmbeds: DiscordEmbed[] } {
  const issues: ValidationIssue[] = [];

  if (payload.username.trim().length > DISCORD_LIMITS.MAX_USERNAME) {
    issues.push({
      field: "username",
      message: `Custom username maksimal ${DISCORD_LIMITS.MAX_USERNAME} karakter.`,
    });
  }

  if (payload.avatarUrl.trim() && !isValidHttpUrl(payload.avatarUrl)) {
    issues.push({
      field: "avatarUrl",
      message: "Avatar URL harus diawali http:// atau https:// yang valid.",
    });
  }

  for (const r of payload.mentions.roleIds) {
    if (r.trim() && !isValidSnowflake(r)) {
      issues.push({
        field: "mentions",
        message: `Role ID "${r}" tidak valid (harus 17–20 digit angka).`,
      });
    }
  }

  if (payload.textContent.length > DISCORD_LIMITS.MAX_CONTENT) {
    issues.push({
      field: "textContent",
      message: `Teks pesan maksimal ${DISCORD_LIMITS.MAX_CONTENT} karakter (saat ini ${payload.textContent.length}).`,
    });
  }

  let totalEmbedChars = 0;
  const mappedEmbeds: DiscordEmbed[] = [];

  if (payload.mode === "text") {
    if (!payload.textContent.trim()) {
      issues.push({
        field: "textContent",
        message: "Isi pesan teks tidak boleh kosong.",
      });
    }
    return { issues, totalEmbedChars: 0, mappedEmbeds: [] };
  }

  // Mode EMBED
  if (payload.embeds.length === 0) {
    issues.push({
      field: "embeds",
      message: "Minimal harus ada 1 Embed.",
    });
  }

  if (payload.embeds.length > DISCORD_LIMITS.MAX_EMBEDS) {
    issues.push({
      field: "embeds",
      message: `Maksimal ${DISCORD_LIMITS.MAX_EMBEDS} Embed dalam satu pesan Discord.`,
    });
  }

  payload.embeds.forEach((flex, idx) => {
    const label = `Embed #${idx + 1}`;
    const mapped = mapFlexibleEmbedToDiscord(flex, attachmentMap);

    // Validasi URL invalid di blok
    for (const block of flex.blocks) {
      if (block.type === "title" && block.url?.trim() && !isValidHttpUrl(block.url)) {
        issues.push({
          field: `${label}`,
          message: `${label}: URL pada Title tidak valid.`,
        });
      }
      if (block.type === "author") {
        if (block.url?.trim() && !isValidHttpUrl(block.url)) {
          issues.push({
            field: `${label}`,
            message: `${label}: URL Author tidak valid.`,
          });
        }
        if (block.iconUrl?.trim() && !isValidHttpUrl(block.iconUrl)) {
          issues.push({
            field: `${label}`,
            message: `${label}: Icon URL Author tidak valid.`,
          });
        }
      }
      if (block.type === "footer" && block.iconUrl?.trim() && !isValidHttpUrl(block.iconUrl)) {
        issues.push({
          field: `${label}`,
          message: `${label}: Icon URL Footer tidak valid.`,
        });
      }
      if (
        (block.type === "thumbnail" || block.type === "image") &&
        block.source === "url" &&
        block.url.trim() &&
        !isValidHttpUrl(block.url)
      ) {
        issues.push({
          field: `${label}`,
          message: `${label}: URL ${block.type === "image" ? "Main Image" : "Thumbnail"} tidak valid.`,
        });
      }
    }

    if (mapped.title && mapped.title.length > DISCORD_LIMITS.MAX_TITLE) {
      issues.push({
        field: `${label}`,
        message: `${label}: Title utama maksimal ${DISCORD_LIMITS.MAX_TITLE} karakter (${mapped.title.length}).`,
      });
    }

    if (mapped.description && mapped.description.length > DISCORD_LIMITS.MAX_DESCRIPTION) {
      issues.push({
        field: `${label}`,
        message: `${label}: Gabungan Description maksimal ${DISCORD_LIMITS.MAX_DESCRIPTION} karakter (${mapped.description.length}).`,
      });
    }

    if (mapped.author && mapped.author.name.length > DISCORD_LIMITS.MAX_AUTHOR_NAME) {
      issues.push({
        field: `${label}`,
        message: `${label}: Author Name maksimal ${DISCORD_LIMITS.MAX_AUTHOR_NAME} karakter.`,
      });
    }

    if (mapped.footer && mapped.footer.text.length > DISCORD_LIMITS.MAX_FOOTER_TEXT) {
      issues.push({
        field: `${label}`,
        message: `${label}: Footer Text maksimal ${DISCORD_LIMITS.MAX_FOOTER_TEXT} karakter.`,
      });
    }

    if (mapped.fields) {
      if (mapped.fields.length > DISCORD_LIMITS.MAX_FIELDS_PER_EMBED) {
        issues.push({
          field: `${label}`,
          message: `${label}: Maksimal ${DISCORD_LIMITS.MAX_FIELDS_PER_EMBED} Fields per Embed (${mapped.fields.length}).`,
        });
      }
      mapped.fields.forEach((f, fIdx) => {
        if (f.name.length > DISCORD_LIMITS.MAX_FIELD_NAME) {
          issues.push({
            field: `${label}`,
            message: `${label} Field #${fIdx + 1}: Name maksimal ${DISCORD_LIMITS.MAX_FIELD_NAME} karakter.`,
          });
        }
        if (f.value.length > DISCORD_LIMITS.MAX_FIELD_VALUE) {
          issues.push({
            field: `${label}`,
            message: `${label} Field #${fIdx + 1}: Value maksimal ${DISCORD_LIMITS.MAX_FIELD_VALUE} karakter.`,
          });
        }
      });
    }

    totalEmbedChars += countEmbedCharacters(mapped);
    if (!isEmbedEmpty(mapped)) {
      mappedEmbeds.push(mapped);
    }
  });

  if (totalEmbedChars > DISCORD_LIMITS.MAX_TOTAL_EMBED_CHARS) {
    issues.push({
      field: "embeds",
      message: `Total seluruh teks Embed maksimal ${DISCORD_LIMITS.MAX_TOTAL_EMBED_CHARS} karakter (saat ini ${totalEmbedChars}).`,
    });
  }

  if (mappedEmbeds.length === 0 && !payload.textContent.trim()) {
    issues.push({
      field: "embeds",
      message: "Embed tidak boleh kosong. Tambahkan minimal Title, Description, Field, atau Gambar.",
    });
  }

  return { issues, totalEmbedChars, mappedEmbeds };
}

export function buildDiscordWebhookPayload(
  payload: ComposerPayload,
  attachmentMap?: Map<string, string>
): DiscordWebhookPayload {
  const { mappedEmbeds } = validateComposerPayload(payload, attachmentMap);
  const webhookPayload: DiscordWebhookPayload = {
    allowed_mentions: buildAllowedMentions(payload.mentions),
  };

  const trimmedContent = payload.textContent.trim();
  if (trimmedContent) {
    webhookPayload.content = trimmedContent;
  }

  const trimmedUsername = payload.username.trim();
  if (trimmedUsername) {
    webhookPayload.username = trimmedUsername;
  }

  const trimmedAvatar = payload.avatarUrl.trim();
  if (trimmedAvatar && isValidHttpUrl(trimmedAvatar)) {
    webhookPayload.avatar_url = trimmedAvatar;
  }

  if (payload.mode === "embed" && mappedEmbeds.length > 0) {
    webhookPayload.embeds = mappedEmbeds;
  }

  return webhookPayload;
}
