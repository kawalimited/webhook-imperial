import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function EventBuildPage() {
  return <ChannelPageServer channelId="event-build" />;
}
