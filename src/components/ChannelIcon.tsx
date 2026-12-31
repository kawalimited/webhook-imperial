import {
  ClipboardList,
  Hammer,
  Megaphone,
  MessageCircle,
  ScrollText,
  Server,
  Shield,
  Video,
} from "lucide-react";
import type { ChannelConfig } from "@/types/webhook";

export function ChannelIcon({
  name,
  className = "h-5 w-5",
}: {
  name: ChannelConfig["iconName"];
  className?: string;
}) {
  switch (name) {
    case "megaphone":
      return <Megaphone className={className} />;
    case "scroll":
      return <ScrollText className={className} />;
    case "clipboard":
      return <ClipboardList className={className} />;
    case "server":
      return <Server className={className} />;
    case "message-circle":
      return <MessageCircle className={className} />;
    case "video":
      return <Video className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "hammer":
      return <Hammer className={className} />;
  }
}
