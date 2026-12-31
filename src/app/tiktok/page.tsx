import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function TiktokPage() {
  return <ChannelPageServer channelId="tiktok" />;
}
