import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { withLogging } from "@/lib/logger";
import { apiUrl } from "@/lib/env";
import { passThrough } from "@/lib/proxy";

export const dynamic = "force-dynamic";

// Q2(b)3: the role is checked HERE again, on the server. Middleware alone is never trusted.
export const PATCH = withLogging(async (req, ctx: { params: Promise<{ id: string }> }, log) => {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  if (token.role !== "staff") {
    log.warn({ role: token.role }, "non-staff attempted a staff action");
    return NextResponse.json({ message: "Staff only" }, { status: 403 });
  }
  const { id } = await ctx.params;
  const payload = await req.json().catch(() => ({}));
  log.info({ bookingId: id, status: payload?.status }, "staff status change");
  const res = await fetch(apiUrl(`/bookings/${encodeURIComponent(id)}/status`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.accessToken}` },
    body: JSON.stringify({ status: payload?.status }),
    cache: "no-store",
  });
  return passThrough(res);
});
