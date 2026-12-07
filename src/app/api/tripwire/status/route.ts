import { NextResponse } from "next/server";
import { buildTripwireStatus } from "@/lib/tripwire/status";
import type { TripwireStatusResponse } from "@/lib/tripwire/types";

export const dynamic = "force-dynamic";

const CACHE_MS = 60_000;

let cache: { at: number; value: TripwireStatusResponse } | null = null;

export async function GET() {
  try {
    if (cache && Date.now() - cache.at < CACHE_MS) {
      return NextResponse.json(cache.value, {
        headers: { "Cache-Control": "public, s-maxage=45, stale-while-revalidate=60" },
      });
    }

    const status = await buildTripwireStatus();
    cache = { at: Date.now(), value: status };

    return NextResponse.json(status, {
      headers: { "Cache-Control": "public, s-maxage=45, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("[tripwire status]", error);
    const body: TripwireStatusResponse = {
      ok: false,
      generatedAt: new Date().toISOString(),
      onchain: {
        key: "onchain",
        title: "Base contract & liquidity",
        state: "caution",
        headline: "Status unavailable",
        detail: "The Tripwire status engine could not read Base data. Try again in a moment.",
        lines: [],
      },
      regime: {
        key: "regime",
        title: "Market session & volatility",
        state: "caution",
        headline: "Status unavailable",
        detail: "Session windows could not be computed.",
        lines: [],
      },
      error: "Tripwire status is unavailable right now.",
    };
    return NextResponse.json(body, { status: 503 });
  }
}
