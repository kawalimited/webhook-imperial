import { redirect } from "next/navigation";
import { DashboardHub } from "@/components/DashboardHub";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllChannelsPublicStatus } from "@/lib/webhook-server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const channels = getAllChannelsPublicStatus();
  return <DashboardHub channels={channels} sessionExpiresAt={session.exp * 1000} />;
}
