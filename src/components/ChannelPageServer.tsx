import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import type { ChannelId } from "@/types/webhook";

export async function ChannelPageServer({
  channelId,
}: {
  channelId: ChannelId;
}): Promise<React.ReactElement | null> {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/#${channelId}`)}`);
  }

  // Arahkan route lama (/announcement, /rules, dll) ke mode single-page hash (/#announcement)
  redirect(`/#${channelId}`);
  return null;
}
