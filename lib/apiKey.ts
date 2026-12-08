import { NextRequest, NextResponse } from "next/server";
import { safeEqual } from "@/lib/auth";

/** Returns an error response if the key is bad, or null if the caller may proceed. */
export function checkApiKey(req: NextRequest): NextResponse | null {
  const keys = (process.env.API_KEYS ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    return NextResponse.json({ error: "API access is not configured." }, { status: 503 });
  }

  const auth = req.headers.get("authorization") ?? "";
  const provided =
    req.headers.get("x-api-key") ??
    (auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "");

  let ok = false;
  for (const k of keys) if (provided && safeEqual(provided, k)) ok = true;

  return ok
    ? null
    : NextResponse.json({ error: "Invalid or missing API key." }, { status: 401 });
}