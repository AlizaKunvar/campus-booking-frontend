import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * 1) Correlation ID: read x-correlation-id (or create one), forward it to the route and echo it back.
 * 2) Route protection: /dashboard needs a login, /staff needs the staff role.
 * Runs on the Edge runtime, so no pino here; the Route Handlers log with the same ID (see lib/logger.ts).
 */
export async function middleware(req: NextRequest) {
  const correlationId = req.headers.get("x-correlation-id") ?? crypto.randomUUID();
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-correlation-id", correlationId);

  const { pathname } = req.nextUrl;
  const needsLogin = pathname.startsWith("/dashboard") || pathname.startsWith("/staff");

  if (needsLogin) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    let redirectTo: URL | null = null;
    if (!token) {
      redirectTo = new URL("/login", req.url);
      redirectTo.searchParams.set("callbackUrl", pathname);
    } else if (pathname.startsWith("/staff") && token.role !== "staff") {
      redirectTo = new URL("/dashboard", req.url);        // logged in but wrong role
    }
    if (redirectTo) {
      const redirect = NextResponse.redirect(redirectTo);
      redirect.headers.set("x-correlation-id", correlationId);
      return redirect;
    }
  }

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set("x-correlation-id", correlationId);
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
