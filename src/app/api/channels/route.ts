import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { getAllChannelsPublicStatus } from "@/lib/webhook-server";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const channels = getAllChannelsPublicStatus();
  const totalConfigured = channels.filter((c) => c.status === "CONFIGURED").length;

  return NextResponse.json({
    totalChannels: channels.length,
    totalConfigured,
    channels,
  });
}
