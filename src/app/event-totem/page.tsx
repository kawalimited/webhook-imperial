import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function EventTotemPage() {
  return <ChannelPageServer channelId="event-totem" />;
}
