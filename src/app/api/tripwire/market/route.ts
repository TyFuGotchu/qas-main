import { NextResponse } from "next/server";
import { TRIPWIRE_TOKEN_ADDRESS } from "@/lib/tripwire/config";
import { fetchMarketSummary } from "@/lib/tripwire/dexscreener";
import type { MarketResponse } from "@/lib/tripwire/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const market = await fetchMarketSummary(TRIPWIRE_TOKEN_ADDRESS);

  if (!market) {
    const body: MarketResponse = {
      ok: false,
      market: null,
      error: "Live DEX Screener data is unavailable right now.",
    };
    return NextResponse.json(body, { status: 502 });
  }

  const body: MarketResponse = { ok: true, market };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
  });
}
