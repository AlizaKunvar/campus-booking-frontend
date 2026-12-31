import type { Booking, BookingStatus, Resource } from "./types";

/* The API field names are read in ONE place. If your API names a field differently,
   change it here and nothing else needs to move. */

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeResource(raw: any): Resource {
  return {
    id: String(raw?.id ?? raw?._id ?? ""),
    name: String(raw?.name ?? raw?.title ?? "Untitled equipment"),
    description: String(raw?.description ?? ""),
    category: String(raw?.category ?? ""),
    availableQuantity: num(raw?.availableQuantity ?? raw?.available ?? raw?.availableUnits ?? raw?.unitsLeft ?? raw?.quantityAvailable ?? raw?.stock),
    totalQuantity: num(raw?.totalQuantity ?? raw?.total ?? raw?.totalUnits ?? raw?.quantity),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeBooking(raw: any, resourceName?: string): Booking {
  return {
    id: String(raw?.id ?? raw?._id ?? ""),
    resourceId: String(raw?.resourceId ?? raw?.resource?.id ?? raw?.resource_id ?? ""),
    resourceName: String(raw?.resourceName ?? raw?.resource?.name ?? resourceName ?? "Equipment"),
    quantity: Number(raw?.quantity ?? raw?.units ?? 1),
    status: (raw?.status ?? "pending") as BookingStatus,
    createdAt: String(raw?.createdAt ?? raw?.created_at ?? new Date().toISOString()),
  };
}

// Pull a human-readable message out of whatever error shape the API returns (409, 422, ...).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractMessage(body: any, status?: number): string {
  if (typeof body === "string" && body.trim()) return body;
  if (body) {
    if (typeof body.message === "string") return body.message;
    if (typeof body.error === "string") return body.error;
    if (typeof body.error?.message === "string") return body.error.message;
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.errors) && body.errors.length) {
      return body.errors.map((e: unknown) => (typeof e === "string" ? e : (e as { message?: string })?.message ?? JSON.stringify(e))).join("; ");
    }
  }
  if (status === 401) return "You need to sign in again.";
  if (status === 403) return "You are not allowed to do that.";
  if (status === 409) return "Request conflicts with the current state.";
  if (status === 422) return "Some of the values are invalid.";
  return "Something went wrong. Please try again.";
}
