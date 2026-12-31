import pino from "pino";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "campus-booking-frontend" },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/**
 * Wraps a Route Handler. The middleware has already read/created x-correlation-id; this reads it
 * back and puts it on a child logger, so EVERY line written for this request carries the same ID.
 */
export function withLogging<C = unknown>(
  handler: (req: NextRequest, ctx: C, log: pino.Logger) => Promise<Response>,
) {
  return async (req: NextRequest, ctx: C): Promise<Response> => {
    const correlationId = req.headers.get("x-correlation-id") ?? randomUUID();
    const log = logger.child({ correlationId });
    const started = Date.now();
    log.info({ method: req.method, path: req.nextUrl.pathname }, "request received");
    try {
      const res = await handler(req, ctx, log);
      res.headers.set("x-correlation-id", correlationId);
      log.info({ status: res.status, durationMs: Date.now() - started }, "request completed");
      return res;
    } catch (err) {
      log.error({ err }, "request failed");
      return NextResponse.json({ message: "Internal server error" }, { status: 500, headers: { "x-correlation-id": correlationId } });
    }
  };
}
