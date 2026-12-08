import { NextRequest, NextResponse } from "next/server";
import { fetchHoldings } from "@/lib/sheets";
import { checkApiKey } from "@/lib/apiKey";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const denied = checkApiKey(req);
  if (denied) return denied;

  try {
    const holdings = await fetchHoldings();
    return NextResponse.json({
      fetchedAt: new Date().toISOString(),
      count: holdings.length,
      holdings: holdings.map((h) => ({
        isin: h.isin,
        description: h.description,
        lastTransactionDate: h.lastTransactionDate,
        quantity: h.quantity,
      })),
    });
  } catch {
    // Don't leak internal error details to outside callers.
    return NextResponse.json({ error: "Data temporarily unavailable." }, { status: 502 });
  }
}