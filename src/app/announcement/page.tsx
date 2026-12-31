import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function AnnouncementPage() {
  return <ChannelPageServer channelId="announcement" />;
}
