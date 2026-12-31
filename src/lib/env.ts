// Server-only helpers. API_BASE_URL comes from the environment (Vercel settings), never committed.
export class ApiConfigError extends Error {}

export function apiBase(): string {
  const raw =
    process.env.API_BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return raw.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
}

export function apiUrl(path: string): string {
  const base = apiBase();
  if (!base) throw new ApiConfigError("API_BASE_URL is not set");
  return `${base}/api/v1${path}`;
}
