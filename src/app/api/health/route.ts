import { NextResponse } from "next/server";
import { withLogging } from "@/lib/logger";
import { apiUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

// Q4.1: 200 when the API is reachable, 503 when it is not
export const GET = withLogging(async (_req, _ctx, log) => {
  let api: "up" | "down" = "down";
  try {
    log.info("checking API dependency");
    const res = await fetch(apiUrl("/resources?limit=1"), { cache: "no-store", signal: AbortSignal.timeout(3000) });
    api = res.ok ? "up" : "down";
  } catch (err) {
    log.warn({ err: (err as Error).message }, "API dependency unreachable");
  }
  const healthy = api === "up";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: healthy ? 200 : 503 },
  );
});
