import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ChannelWorkspace } from "@/components/ChannelWorkspace";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllChannelsPublicStatus } from "@/lib/webhook-server";
import type { ChannelId } from "@/types/webhook";

export async function ChannelPageServer({
  channelId,
}: {
  channelId: ChannelId;
}) {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect(`/login?next=/${channelId}`);
  }

  const channels = getAllChannelsPublicStatus();
  const current = channels.find((c) => c.id === channelId);
  if (!current) {
    redirect("/dashboard");
  }

  return (
    <AppShell channels={channels} sessionExpiresAt={session.exp * 1000}>
      <ChannelWorkspace channel={current} />
    </AppShell>
  );
}
