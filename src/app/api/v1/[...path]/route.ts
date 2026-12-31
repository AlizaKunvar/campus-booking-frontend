import { NextRequest, NextResponse } from "next/server";

/**
 * Stand-in for the exam API (same endpoints and status codes), served by this same Next.js app,
 * so Vercel hosts everything on ONE url. Point API_BASE_URL at your own site's URL.
 * State lives in memory (globalThis): fine for a demo, it resets when Vercel recycles the instance.
 */
export const dynamic = "force-dynamic";

type Role = "student" | "staff";
type Status = "pending" | "confirmed" | "completed" | "cancelled";
interface User { id: number; username: string; name: string; role: Role }
interface Res { id: number; name: string; category: string; description: string; totalQuantity: number; availableQuantity: number }
interface Loan { id: number; resourceId: number; resourceName: string; quantity: number; status: Status; userId: number; createdAt: string }
interface Db { resources: Res[]; loans: Loan[]; nextLoan: number }

const USERS: Record<string, User> = {
  student1: { id: 1, username: "student1", name: "Student One", role: "student" },
  staff1: { id: 2, username: "staff1", name: "Staff One", role: "staff" },
};
const FORWARD: Record<Status, Status[]> = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"], completed: [], cancelled: [] };

function seed(): Db {
  const rows: [string, string, number][] = [
    ["Oscilloscope", "Electronics", 5], ["Arduino Uno Kit", "Electronics", 10], ["Digital Multimeter", "Electronics", 8],
    ["Soldering Station", "Electronics", 4], ["Raspberry Pi 4", "Computing", 6], ["Logic Analyzer", "Electronics", 2],
    ["Function Generator", "Electronics", 3], ["Breadboard Pack", "Electronics", 20], ["3D Printer Slot", "Fabrication", 1],
    ["VR Headset", "Computing", 3], ["Network Switch", "Computing", 4], ["Power Supply Bench", "Electronics", 5],
  ];
  return {
    resources: rows.map(([name, category, n], i) => ({ id: i + 1, name, category, description: `${name} for lab sessions.`, totalQuantity: n, availableQuantity: n })),
    loans: [], nextLoan: 1,
  };
}
const g = globalThis as unknown as { __labDb?: Db };
const db = (g.__labDb ??= seed());

const json = (status: number, body?: unknown) => NextResponse.json(body ?? {}, { status });
const whoIs = (req: NextRequest): User | null => USERS[(req.headers.get("authorization") ?? "").replace("Bearer token-", "")] ?? null;

async function handle(req: NextRequest) {
  const p = req.nextUrl.pathname.replace(/^\/api\/v1/, "");
  const m = req.method;

  if (m === "POST" && p === "/auth/login") {
    const { username, password } = await req.json().catch(() => ({}));
    const u = USERS[username];
    return u && password === "pass1234" ? json(200, { accessToken: `token-${username}`, user: u }) : json(401, { message: "Invalid credentials" });
  }
  if (m === "GET" && p === "/resources") {
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
    const limit = Math.max(1, Number(req.nextUrl.searchParams.get("limit")) || 10);
    const q = (req.nextUrl.searchParams.get("q") ?? "").toLowerCase();
    const list = db.resources.filter((r) => r.name.toLowerCase().includes(q));
    return json(200, { data: list.slice((page - 1) * limit, page * limit), meta: { page, limit, total: list.length, totalPages: Math.max(1, Math.ceil(list.length / limit)) } });
  }
  let mt = p.match(/^\/resources\/(\d+)$/);
  if (m === "GET" && mt) {
    const r = db.resources.find((x) => x.id === Number(mt![1]));
    return r ? json(200, r) : json(404, { message: "Resource not found" });
  }

  const user = whoIs(req);
  if (p.startsWith("/bookings") && !user) return json(401, { message: "Unauthorized" });

  if (m === "POST" && p === "/bookings") {
    if (user!.role !== "student") return json(403, { message: "Students only" });
    const { resourceId, quantity } = await req.json().catch(() => ({}));
    const r = db.resources.find((x) => x.id === Number(resourceId));
    if (!r || !Number.isInteger(quantity) || quantity < 1) {
      return json(422, { message: "Validation failed", errors: [{ message: "resourceId must exist and quantity must be an integer >= 1" }] });
    }
    if (quantity > r.availableQuantity) return json(409, { message: "Not enough units left" });
    r.availableQuantity -= quantity;
    const loan: Loan = { id: db.nextLoan++, resourceId: r.id, resourceName: r.name, quantity, status: "pending", userId: user!.id, createdAt: new Date().toISOString() };
    db.loans.push(loan);
    return json(201, loan);
  }
  if (m === "GET" && p === "/bookings/mine") {
    if (user!.role !== "student") return json(403, { message: "Students only" });
    return json(200, { data: db.loans.filter((b) => b.userId === user!.id).reverse() });
  }
  mt = p.match(/^\/bookings\/(\d+)\/status$/);
  if (m === "PATCH" && mt) {
    if (user!.role !== "staff") return json(403, { message: "Staff only" });
    const b = db.loans.find((x) => x.id === Number(mt![1]));
    if (!b) return json(404, { message: "Booking not found" });
    const { status } = await req.json().catch(() => ({}));
    if (!(status in FORWARD)) return json(422, { message: "Unknown status" });
    if (!FORWARD[b.status].includes(status)) return json(409, { message: `Cannot move from ${b.status} to ${status}` });
    if (status === "cancelled" || status === "completed") db.resources.find((x) => x.id === b.resourceId)!.availableQuantity += b.quantity;
    b.status = status;
    return json(200, b);
  }
  return json(404, { message: "Not found" });
}

export { handle as GET, handle as POST, handle as PATCH };
