export interface MarketQuote {
  price: string | null;
  change24h: number | null;
  volume24h: string | null;
  holders: string | null;
  spark: number[];
  pairUrl: string | null;
}

const empty: MarketQuote = {
  price: null,
  change24h: null,
  volume24h: null,
  holders: null,
  spark: [],
  pairUrl: null,
};

const cache = new Map<string, { at: number; quote: MarketQuote }>();

async function getJson(url: string): Promise<unknown | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(3000),
      headers: { accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

/** DexScreener price and GeckoTerminal sparkline. Missing fields stay null. */
export async function marketForToken(address: string): Promise<MarketQuote> {
  const key = address.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.quote;
  const dex = (await getJson(`https://api.dexscreener.com/latest/dex/tokens/${address}`)) as {
    pairs?: Array<{
      chainId?: string;
      priceUsd?: string;
      priceChange?: { h24?: number };
      volume?: { h24?: number };
      liquidity?: { usd?: number };
      pairAddress?: string;
      url?: string;
    }>;
  } | null;
  const pairs = (dex?.pairs ?? []).filter((pair) => pair.chainId === "base");
  pairs.sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
  const pair = pairs[0];
  if (!pair) {
    cache.set(key, { at: Date.now(), quote: empty });
    return empty;
  }
  let spark: number[] = [];
  let holders: string | null = null;
  const [ohlcv, token] = await Promise.all([
    pair.pairAddress
      ? (getJson(
          `https://api.geckoterminal.com/api/v2/networks/base/pools/${pair.pairAddress}/ohlcv/hour?aggregate=1&limit=24`
        ) as Promise<{ data?: { attributes?: { ohlcv_list?: number[][] } } } | null>)
      : Promise.resolve(null),
    getJson(`https://api.geckoterminal.com/api/v2/networks/base/tokens/${key}`) as Promise<{
      data?: { attributes?: { holders?: { count?: number } | number } };
    } | null>,
  ]);
  const list = ohlcv?.data?.attributes?.ohlcv_list ?? [];
  spark = list.map((candle) => Number(candle[4])).filter((n) => Number.isFinite(n)).reverse();
  const holderField = token?.data?.attributes?.holders;
  if (typeof holderField === "number") holders = String(holderField);
  else if (holderField && typeof holderField.count === "number") holders = String(holderField.count);
  const quote: MarketQuote = {
    price: pair.priceUsd ?? null,
    change24h: typeof pair.priceChange?.h24 === "number" ? pair.priceChange.h24 : null,
    volume24h: pair.volume?.h24 == null ? null : String(pair.volume.h24),
    holders,
    spark,
    pairUrl: pair.url ?? null,
  };
  cache.set(key, { at: Date.now(), quote });
  return quote;
}
