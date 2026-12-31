// Server-side fetchers for the PUBLIC endpoints (used by Server Components).
import { apiUrl } from "./env";
import { normalizeResource } from "./normalize";
import type { Paginated, Resource } from "./types";

type CacheOpt = { revalidate: number } | "no-store";

function cacheInit(c: CacheOpt): RequestInit {
  return c === "no-store" ? { cache: "no-store" } : { next: { revalidate: c.revalidate } };
}

export async function fetchResources(
  params: { page?: number; limit?: number; q?: string },
  cache: CacheOpt = "no-store",
): Promise<Paginated<Resource>> {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page ?? 1));
  sp.set("limit", String(params.limit ?? 9));
  if (params.q) sp.set("q", params.q);
  const res = await fetch(apiUrl(`/resources?${sp}`), cacheInit(cache));
  if (!res.ok) throw new Error(`Resources request failed (${res.status})`);
  const body = await res.json();
  const list = Array.isArray(body) ? body : body.data ?? [];
  const meta = body.meta ?? { page: params.page ?? 1, limit: params.limit ?? 9, total: list.length, totalPages: 1 };
  return { data: list.map(normalizeResource), meta };
}

/** Returns null when the API answers 404 so the page can call notFound(). */
export async function fetchResource(id: string, cache: CacheOpt): Promise<Resource | null> {
  const res = await fetch(apiUrl(`/resources/${encodeURIComponent(id)}`), cacheInit(cache));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Resource request failed (${res.status})`);
  const body = await res.json();
  return normalizeResource(body?.data ?? body);
}
