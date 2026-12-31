import { NextResponse } from "next/server";

// Re-sends the API's status + JSON body unchanged, so a 409 message reaches the browser intact.
export async function passThrough(res: Response): Promise<NextResponse> {
  if (res.status === 204) return new NextResponse(null, { status: 204 });
  const text = await res.text();
  let body: unknown;
  try { body = text ? JSON.parse(text) : {}; } catch { body = { message: text }; }
  return NextResponse.json(body, { status: res.status });
}
