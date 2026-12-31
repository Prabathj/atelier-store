import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Redirects visitors without a session cookie before anything renders. The cookie is not verified
 * here, so this is not access control: pages must call requireUser() or requireAdmin().
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
