import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function RulesPage() {
  return <ChannelPageServer channelId="rules" />;
}
