// Local stand-in for the exam API (same endpoints, same status codes) so you can develop and test offline.
// Run: npm run mock-api   (listens on :4000)   Users: student1 / staff1, password pass1234
import http from "node:http";

const users = {
  student1: { id: 1, username: "student1", name: "Student One", role: "student" },
  staff1: { id: 2, username: "staff1", name: "Staff One", role: "staff" },
};
const resources = [
  ["Oscilloscope", "Electronics", 5], ["Arduino Uno Kit", "Electronics", 10], ["Digital Multimeter", "Electronics", 8],
  ["Soldering Station", "Electronics", 4], ["Raspberry Pi 4", "Computing", 6], ["Logic Analyzer", "Electronics", 2],
  ["Function Generator", "Electronics", 3], ["Breadboard Pack", "Electronics", 20], ["3D Printer Slot", "Fabrication", 1],
  ["VR Headset", "Computing", 3], ["Network Switch", "Computing", 4], ["Power Supply Bench", "Electronics", 5],
].map(([name, category, n], i) => ({ id: i + 1, name, category, description: `${name} for lab sessions.`, totalQuantity: n, availableQuantity: n }));
const bookings = [];
let nextBooking = 1;
const FORWARD = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"], completed: [], cancelled: [] };

const send = (res, status, body) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const readBody = (req) => new Promise((ok) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { ok(JSON.parse(d || "{}")); } catch { ok({}); } }); });
const who = (req) => { const t = (req.headers.authorization || "").replace("Bearer ", ""); return users[t.replace("token-", "")] || null; };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const p = url.pathname.replace(/^\/api\/v1/, "");
  if (!url.pathname.startsWith("/api/v1")) return send(res, 404, { message: "Not found" });

  if (req.method === "POST" && p === "/auth/login") {
    const { username, password } = await readBody(req);
    if (users[username] && password === "pass1234") return send(res, 200, { accessToken: `token-${username}`, user: users[username] });
    return send(res, 401, { message: "Invalid credentials" });
  }
  if (req.method === "GET" && p === "/resources") {
    const page = Math.max(1, +url.searchParams.get("page") || 1), limit = Math.max(1, +url.searchParams.get("limit") || 10);
    const q = (url.searchParams.get("q") || "").toLowerCase();
    const list = resources.filter((r) => r.name.toLowerCase().includes(q));
    return send(res, 200, { data: list.slice((page - 1) * limit, page * limit), meta: { page, limit, total: list.length, totalPages: Math.max(1, Math.ceil(list.length / limit)) } });
  }
  let m = p.match(/^\/resources\/(\d+)$/);
  if (req.method === "GET" && m) { const r = resources.find((x) => x.id === +m[1]); return r ? send(res, 200, r) : send(res, 404, { message: "Resource not found" }); }

  const user = who(req);
  if (p.startsWith("/bookings") && !user) return send(res, 401, { message: "Unauthorized" });

  if (req.method === "POST" && p === "/bookings") {
    if (user.role !== "student") return send(res, 403, { message: "Students only" });
    const { resourceId, quantity } = await readBody(req);
    const r = resources.find((x) => x.id === Number(resourceId));
    if (!r || !Number.isInteger(quantity) || quantity < 1) return send(res, 422, { message: "Validation failed", errors: [{ message: "resourceId must exist and quantity must be an integer >= 1" }] });
    if (quantity > r.availableQuantity) return send(res, 409, { message: "Not enough units left" });
    r.availableQuantity -= quantity;
    const b = { id: nextBooking++, resourceId: r.id, resourceName: r.name, quantity, status: "pending", userId: user.id, createdAt: new Date().toISOString() };
    bookings.push(b);
    return send(res, 201, b);
  }
  if (req.method === "GET" && p === "/bookings/mine") {
    if (user.role !== "student") return send(res, 403, { message: "Students only" });
    return send(res, 200, { data: bookings.filter((b) => b.userId === user.id).reverse() });
  }
  m = p.match(/^\/bookings\/(\d+)\/status$/);
  if (req.method === "PATCH" && m) {
    if (user.role !== "staff") return send(res, 403, { message: "Staff only" });
    const b = bookings.find((x) => x.id === +m[1]);
    if (!b) return send(res, 404, { message: "Booking not found" });
    const { status } = await readBody(req);
    if (!(status in FORWARD)) return send(res, 422, { message: "Unknown status" });
    if (!FORWARD[b.status].includes(status)) return send(res, 409, { message: `Cannot move from ${b.status} to ${status}` });
    if (status === "cancelled" || status === "completed") resources.find((x) => x.id === b.resourceId).availableQuantity += b.quantity;
    b.status = status;
    return send(res, 200, b);
  }
  send(res, 404, { message: "Not found" });
}).listen(process.env.PORT || 4000, () => console.log("mock API running"));
