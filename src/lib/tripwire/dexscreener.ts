import type { MarketSummary } from "./types";

interface DexPair {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  labels?: string[] | null;
  priceUsd?: string;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
}

export interface PoolVenue {
  dexId: string | null;
  labels: string[];
  /** Uniswap v4 pools carry the "v4" label; their liquidity is an NFT position. */
  uniswapV4: boolean;
  liquidityUsd: number | null;
  url: string | null;
}

interface DexResponse {
  pairs?: DexPair[] | null;
}

async function fetchBasePairs(address: string): Promise<DexPair[]> {
  try {
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(address)}`,
      {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(8_000),
        next: { revalidate: 30 },
      }
    );

    if (!response.ok) return [];

    const payload = (await response.json()) as DexResponse;
    const pairs = Array.isArray(payload.pairs) ? payload.pairs : [];
    const basePairs = pairs.filter((pair) => pair.chainId === "base");
    return basePairs.length > 0 ? basePairs : pairs;
  } catch {
    return [];
  }
}

/**
 * Where the token's deepest pool lives. Used to tell an unreadable Uniswap v4
 * NFT position apart from a genuinely unlocked ERC-20 LP.
 */
export async function fetchPoolVenue(address: string): Promise<PoolVenue | null> {
  const candidates = await fetchBasePairs(address);
  if (candidates.length === 0) return null;

  const best = [...candidates].sort(
    (a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0)
  )[0];
  if (!best) return null;

  const labels = (Array.isArray(best.labels) ? best.labels : []).map((label) =>
    String(label).toLowerCase()
  );

  return {
    dexId: typeof best.dexId === "string" ? best.dexId : null,
    labels,
    uniswapV4: labels.includes("v4"),
    liquidityUsd: typeof best.liquidity?.usd === "number" ? best.liquidity.usd : null,
    url: typeof best.url === "string" ? best.url : null,
  };
}

export async function fetchMarketSummary(address: string): Promise<MarketSummary | null> {
  try {
    const candidates = await fetchBasePairs(address);
    if (candidates.length === 0) return null;

    const best = [...candidates].sort(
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
