import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { withLogging } from "@/lib/logger";
import { apiUrl } from "@/lib/env";
import { passThrough } from "@/lib/proxy";

export const dynamic = "force-dynamic";

async function auth(req: NextRequest) {
  return getToken({ req, secret: process.env.NEXTAUTH_SECRET });
}

// GET /api/bookings -> API GET /bookings/mine (student only)
export const GET = withLogging(async (req, _ctx, log) => {
  const token = await auth(req);
  if (!token) return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  if (token.role !== "student") return NextResponse.json({ message: "Only students have loans" }, { status: 403 });
  log.info("fetching my loans from API");
  const res = await fetch(apiUrl("/bookings/mine"), { headers: { Authorization: `Bearer ${token.accessToken}` }, cache: "no-store" });
  return passThrough(res);
});

// POST /api/bookings -> API POST /bookings (student only). 409 / 422 pass through untouched.
export const POST = withLogging(async (req, _ctx, log) => {
  const token = await auth(req);
  if (!token) return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  if (token.role !== "student") return NextResponse.json({ message: "Only students can create loans" }, { status: 403 });
  const payload = await req.json().catch(() => ({}));
  log.info({ resourceId: payload?.resourceId, quantity: payload?.quantity }, "creating loan");
  const res = await fetch(apiUrl("/bookings"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.accessToken}` },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  if (!res.ok) log.warn({ status: res.status }, "API rejected the loan");
  return passThrough(res);
});
