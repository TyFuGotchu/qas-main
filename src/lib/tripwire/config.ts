import type { BadgeKey, NextTierView, TierKey, TierView } from "./types";

const FALLBACK_TOKEN = "0x2fAFaf712abed849dCf74e9394B84b654Cb7CccC" as const;
const FALLBACK_BURN = "0x000000000000000000000000000000000000dEaD" as const;
const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function readAddress(value: string | undefined, fallback: `0x${string}`): `0x${string}` {
  const candidate = (value ?? "").trim();
  return (ADDRESS_PATTERN.test(candidate) ? candidate : fallback) as `0x${string}`;
}

function readChainId(value: string | undefined): number {
  const parsed = Number.parseInt((value ?? "").trim(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 8453;
}

/** $TRIPWIRE contract on Base. Driven by NEXT_PUBLIC_TRIPWIRE_CA. */
export const TRIPWIRE_TOKEN_ADDRESS = readAddress(
  process.env.NEXT_PUBLIC_TRIPWIRE_CA,
  FALLBACK_TOKEN
);

/** Burn sink for one-click burns. Driven by NEXT_PUBLIC_BURN_ADDRESS. */
export const TRIPWIRE_BURN_ADDRESS = readAddress(
  process.env.NEXT_PUBLIC_BURN_ADDRESS,
  FALLBACK_BURN
);

/** Base chain id. Driven by NEXT_PUBLIC_BASE_CHAIN_ID. */
export const TRIPWIRE_CHAIN_ID = readChainId(process.env.NEXT_PUBLIC_BASE_CHAIN_ID);

/** Reown AppKit project id. When unset the connect button falls back to injected wallets. */
export const WALLETCONNECT_PROJECT_ID = (process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "").trim();

export const TRIPWIRE_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://quicksilveralgo.com"
).replace(/\/+$/, "");

export const TRIPWIRE_X_HANDLE = "@tripwirescanner";

export const TRIPWIRE_BASESCAN_TOKEN_URL = `https://basescan.org/token/${TRIPWIRE_TOKEN_ADDRESS}`;

export const TRIPWIRE_DEXSCREENER_URL = `https://dexscreener.com/base/${TRIPWIRE_TOKEN_ADDRESS}`;

export const TRIPWIRE_TRADE_URL = `https://app.uniswap.org/swap?chain=base&outputCurrency=${TRIPWIRE_TOKEN_ADDRESS}`;

export const TRIPWIRE_SCAN_MIN_SCORE_FOR_SHARE = 0;

/** Badges are awarded server-side only, after a verified event. */
export const TRIPWIRE_BADGES: Record<
  BadgeKey,
  { name: string; description: string; requirement: string }
> = {
  "iron-hands": {
    name: "Iron Hands",
    description: "Held a no-sell pledge for the full term.",
    requirement: "Complete a 7, 14, or 30-day no-sell pledge.",
  },
  "supply-reaper": {
    name: "Supply Reaper",
    description: "Burned $TRIPWIRE to the dead address.",
    requirement: "Burn at least 10,000 $TRIPWIRE.",
  },
  "rug-dodger": {
    name: "Rug Dodger",
    description: "Scanned a contract that flagged as high risk.",
    requirement: "Scan a token that scores 75 or higher.",
  },
};

export const SUPPLY_REAPER_MIN_TOKENS = 10_000;

export const RISK_SHARE_THRESHOLD = 75;

/** Flagship holder perk: free Quicksilver Quant Protocol access. */
export const QUANT_PROTOCOL_MIN_TOKENS = 1_000_000;

export const PLEDGE_DURATIONS = [7, 14, 30] as const;

export type PledgeDuration = (typeof PLEDGE_DURATIONS)[number];

export const TIER_TABLE: ReadonlyArray<{
  key: TierKey;
  name: string;
  minTokens: number;
  blurb: string;
}> = [
  {
    key: "public-recon",
    name: "Public Recon",
    minTokens: 0,
    blurb: "Free scans. No holding required.",
  },
  {
    key: "operator",
    name: "Operator",
    minTokens: 100_000,
    blurb: "Holder access and pledge tracking.",
  },
  {
    key: "sentinel",
    name: "Sentinel",
    minTokens: 300_000,
    blurb: "Unlimited scans plus the Quicksilver panels.",
  },
  {
    key: "apex",
    name: "Apex",
    minTokens: QUANT_PROTOCOL_MIN_TOKENS,
    blurb: "Top holder tier.",
  },
];

export function tierForBalance(balanceTokens: number): TierView {
  const safeBalance = Number.isFinite(balanceTokens) ? balanceTokens : 0;
  let current = TIER_TABLE[0];
  for (const tier of TIER_TABLE) {
    if (safeBalance >= tier.minTokens) current = tier;
  }
  const nextTier = TIER_TABLE.find((tier) => tier.minTokens > current.minTokens) ?? null;
  const next: NextTierView | null = nextTier
    ? { key: nextTier.key, name: nextTier.name, minTokens: nextTier.minTokens }
    : null;

  return {
    key: current.key,
    name: current.name,
    minTokens: current.minTokens,
    next,
  };
}

export function tierMeetsSentinel(tier: TierKey): boolean {
  return tier === "sentinel" || tier === "apex";
}

export function tierMeetsOperator(tier: TierKey): boolean {
  return tier === "operator" || tierMeetsSentinel(tier);
}
