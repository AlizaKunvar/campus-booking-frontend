import { extractMessage, normalizeBooking } from "./normalize";
import type { Booking } from "./types";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const text = await res.text();
  let body: unknown = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { message: text }; }
  if (!res.ok) throw new ApiError(res.status, extractMessage(body, res.status));
  return body;
}

export async function getMyBookings(): Promise<Booking[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body: any = await request("/api/bookings");
  const list = Array.isArray(body) ? body : body?.data ?? [];
  return list.map((b: unknown) => normalizeBooking(b));
}

export async function createBooking(input: { resourceId: string; quantity: number }): Promise<Booking> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body: any = await request("/api/bookings", { method: "POST", body: JSON.stringify(input) });
  return normalizeBooking(body?.data ?? body);
}

export async function updateBookingStatus(id: string, status: string) {
  return request(`/api/staff/bookings/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
}
