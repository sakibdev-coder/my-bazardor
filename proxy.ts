import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast redirect for visitors with no session cookie. The cookie is only checked for
 * presence here; `AuthGuard` verifies the session itself with BetterAuth.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const url = new URL("/signin", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  url.searchParams.set("reason", "auth");
  return NextResponse.redirect(url);
}

// Prefetches are skipped: a prefetched redirect would stay in the router cache after signing in.
export const config = {
  matcher: [
    { source: "/product/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/profile/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
  ],
};
