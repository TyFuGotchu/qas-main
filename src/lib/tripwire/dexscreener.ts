import type { MarketSummary } from "./types";

interface DexPair {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  priceUsd?: string;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
}

interface DexResponse {
  pairs?: DexPair[] | null;
}

export async function fetchMarketSummary(address: string): Promise<MarketSummary | null> {
  try {
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(address)}`,
      {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(8_000),
        next: { revalidate: 30 },
      }
    );

    if (!response.ok) return null;

    const payload = (await response.json()) as DexResponse;
    const pairs = Array.isArray(payload.pairs) ? payload.pairs : [];
    if (pairs.length === 0) return null;

    const basePairs = pairs.filter((pair) => pair.chainId === "base");
    const candidates = basePairs.length > 0 ? basePairs : pairs;

    const best = candidates.sort(
      (a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0)
    )[0];

    if (!best) return null;

    return {
      priceUsd: typeof best.priceUsd === "string" ? best.priceUsd : null,
      liquidityUsd: typeof best.liquidity?.usd === "number" ? best.liquidity.usd : null,
      volume24h: typeof best.volume?.h24 === "number" ? best.volume.h24 : null,
      priceChange24h:
        typeof best.priceChange?.h24 === "number" ? best.priceChange.h24 : null,
      fdv: typeof best.fdv === "number" ? best.fdv : null,
      pairAddress: typeof best.pairAddress === "string" ? best.pairAddress : null,
      dexId: typeof best.dexId === "string" ? best.dexId : null,
      url: typeof best.url === "string" ? best.url : null,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
