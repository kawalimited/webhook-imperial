import { ChannelPageServer } from "@/components/ChannelPageServer";

export const dynamic = "force-dynamic";

export default async function DaftarPage() {
  return <ChannelPageServer channelId="daftar" />;
}
