import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Host Protection
  if (path.startsWith("/host")) {
    if (path === "/host/login") {
      return NextResponse.next();
    }
    const hostToken = request.cookies.get("tech_housie_host");
    if (!hostToken || hostToken.value !== "authenticated") {
      return NextResponse.redirect(new URL("/host/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/host/:path*"],
};
