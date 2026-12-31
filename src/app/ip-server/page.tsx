import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function IpServerPage() {
  return <ChannelPageServer channelId="ip-server" />;
}
