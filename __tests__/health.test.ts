/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET } from "@/app/api/health/route";

const req = () => new NextRequest("http://localhost/api/health", { headers: { "x-correlation-id": "test-123" } });

describe("GET /api/health", () => {
  beforeEach(() => { process.env.API_BASE_URL = "http://api.test"; });
  afterEach(() => jest.restoreAllMocks());

  it("returns 200 when the API is up", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue({ ok: true, status: 200 } as Response);
    const res = await GET(req(), undefined);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.dependencies.api).toBe("up");
    expect(res.headers.get("x-correlation-id")).toBe("test-123");
    expect(typeof body.uptime).toBe("number");
  });

  it("returns 503 when the API is down", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("ECONNREFUSED"));
    const res = await GET(req(), undefined);
    expect(res.status).toBe(503);
    expect((await res.json()).dependencies.api).toBe("down");
  });
});
