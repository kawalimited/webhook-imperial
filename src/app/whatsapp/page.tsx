import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function WhatsappPage() {
  return <ChannelPageServer channelId="whatsapp" />;
}
