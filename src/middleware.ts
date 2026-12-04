import { NextRequest, NextResponse } from "next/server";
export function middleware(request: NextRequest) {
  const protectedPath =
    request.nextUrl.pathname.startsWith("/admin") ||
    request.nextUrl.pathname.startsWith("/partner");
  if (protectedPath && !request.cookies.has("steelrail_session"))
    return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*", "/partner/:path*"] };
