import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from "@/lib/session-edge";

const PROTECTED_PATHS = [
  "/dashboard",
  "/announcement",
  "/rules",
  "/daftar",
  "/ip-server",
  "/whatsapp",
  "/tiktok",
  "/event-totem",
  "/event-build",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionTokenEdge(token, process.env.SESSION_SECRET);

  if (pathname === "/login") {
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (isProtectedPath(pathname)) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/announcement/:path*",
    "/rules/:path*",
    "/daftar/:path*",
    "/ip-server/:path*",
    "/whatsapp/:path*",
    "/tiktok/:path*",
    "/event-totem/:path*",
    "/event-build/:path*",
  ],
};
