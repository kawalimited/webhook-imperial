export type ChannelId =
  | "announcement"
  | "rules"
  | "daftar"
  | "ip-server"
  | "whatsapp"
  | "tiktok"
  | "event-totem"
  | "event-build";

export type WebhookStatus = "CONFIGURED" | "NOT CONFIGURED";

export type MessageMode = "text" | "embed";

export interface ChannelConfig {
  id: ChannelId;
  route: `/${ChannelId}`;
  name: string;
  title: string;
  discordChannel: string;
  description: string;
  cardDescription: string;
  templateTitle: string;
  envKey:
    | "WEBHOOK_ANNOUNCEMENT"
    | "WEBHOOK_RULES"
    | "WEBHOOK_DAFTAR"
    | "WEBHOOK_IP_SERVER"
    | "WEBHOOK_WHATSAPP"
    | "WEBHOOK_TIKTOK"
    | "WEBHOOK_EVENT_TOTEM"
    | "WEBHOOK_EVENT_BUILD";
  iconName:
    | "megaphone"
    | "scroll"
    | "clipboard"
    | "server"
    | "message-circle"
    | "video"
    | "shield"
    | "hammer";
  accentColor: string;
}

export interface ChannelStatusInfo extends ChannelConfig {
  status: WebhookStatus;
}

export type PublicChannelInfo = Omit<ChannelStatusInfo, "envKey">;

export type EmbedBlockType =
  | "title"
  | "description"
  | "field"
  | "author"
  | "footer"
  | "thumbnail"
  | "image"
  | "timestamp";

export interface UploadedImageRef {
  fileKey: string;
  filename: string;
  mimeType: string;
  size: number;
  previewUrl: string;
}

export interface TitleBlock {
  id: string;
  type: "title";
  text: string;
  url?: string;
}

export interface DescriptionBlock {
  id: string;
  type: "description";
  text: string;
}

export interface FieldBlock {
  id: string;
  type: "field";
  name: string;
  value: string;
  inline: boolean;
}

export interface AuthorBlock {
  id: string;
  type: "author";
  name: string;
  url?: string;
  iconUrl?: string;
}

export interface FooterBlock {
  id: string;
  type: "footer";
  text: string;
  iconUrl?: string;
}

export interface ThumbnailBlock {
  id: string;
  type: "thumbnail";
  source: "upload" | "url";
  url: string;
  fileKey?: string;
}

export interface ImageBlock {
  id: string;
  type: "image";
  source: "upload" | "url";
  url: string;
  fileKey?: string;
}

export interface TimestampBlock {
  id: string;
  type: "timestamp";
  mode: "now" | "custom";
  isoValue: string;
}

export type EmbedBlock =
  | TitleBlock
  | DescriptionBlock
  | FieldBlock
  | AuthorBlock
  | FooterBlock
  | ThumbnailBlock
  | ImageBlock
  | TimestampBlock;

export interface FlexibleEmbed {
  id: string;
  color: string;
  blocks: EmbedBlock[];
}

export interface MentionSettings {
  allowEveryone: boolean;
  allowHere: boolean;
  roleIds: string[];
}

export interface ComposerPayload {
  channelId: ChannelId;
  mode: MessageMode;
  username: string;
  avatarUrl: string;
  textContent: string;
  embeds: FlexibleEmbed[];
  mentions: MentionSettings;
}

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbed {
  title?: string;
  url?: string;
  description?: string;
  color?: number;
  fields?: DiscordEmbedField[];
  author?: {
    name: string;
    url?: string;
    icon_url?: string;
  };
  footer?: {
    text: string;
    icon_url?: string;
  };
  thumbnail?: {
    url: string;
  };
  image?: {
    url: string;
  };
  timestamp?: string;
}

export interface DiscordWebhookPayload {
  content?: string;
  username?: string;
  avatar_url?: string;
  embeds?: DiscordEmbed[];
  allowed_mentions: {
    parse: Array<"everyone">;
    roles: string[];
    users: string[];
  };
}

export interface ValidationIssue {
  field: string;
  message: string;
}
