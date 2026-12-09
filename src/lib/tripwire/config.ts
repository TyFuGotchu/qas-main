import type { BadgeKey, LadderTierView, NextTierView, TierKey, TierView } from "./types";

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

/**
 * Canonical public share URL. Hardcoded on purpose: share text must never inherit
 * the request origin or a local env var, or a localhost:8080 build mints
 * "localhost:8080/tripwire" links into every post.
 */
export const TRIPWIRE_PUBLIC_URL = "https://quicksilveralgo.com/tripwire";

/** Uniswap v4 PoolManager on Base. v4 liquidity is an NFT position, not an ERC-20 LP. */
export const UNISWAP_V4_POOL_MANAGER = "0x498581ff718922c3f8e6a244956af099b2652b2b";

/** Accurate LP status for v4 pools, where GoPlus cannot read a locked LP balance. */
export const LP_V4_STATUS_LABEL = "Uniswap v4 Position — Verify LP NFT Lock on Explorer";

export const TRIPWIRE_BASESCAN_HOLDERS_URL = (address: string) =>
  `https://basescan.org/token/${address}#balances`;

export const TRIPWIRE_DEXSCREENER_POOL_URL = (address: string) =>
  `https://dexscreener.com/base/${address}`;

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

/** Flagship holder perk: free Quicksilver Quant Protocol access. Tier 13. */
export const QUANT_PROTOCOL_MIN_TOKENS = 1_000_000;

/** Tier 13 also unlocks the full holder-only preset and config vault. */
export const QUANT_VAULT_MIN_TOKENS = QUANT_PROTOCOL_MIN_TOKENS;

/** Tier 6 sits at 300,000 and keeps the Quicksilver alert desk gate where it is today. */
export const SIGNAL_DESK_MIN_TOKENS = 300_000;

/** Tier 1 — the first rung, where the weekly session and volatility drops start. */
export const ALERT_FEED_MIN_TOKENS = 50_000;

export const PLEDGE_DURATIONS = [7, 14, 30] as const;

export type PledgeDuration = (typeof PLEDGE_DURATIONS)[number];

const RECON_PERKS = "Live Tripwire alert feed · weekly session and volatility drops";
const OPERATOR_PERKS = "Scanner priority · weekly macro and session notes";

/**
 * The 15-rung holding ladder, 50,000 to 10,000,000+ $TRIPWIRE.
 * Index order is the rung order; `tierForBalance` walks it from the bottom.
 */
export const TIER_LADDER: ReadonlyArray<LadderTierView> = [
  { key: "tier-1", rank: 1, name: "Recon I", group: "Recon Ladder", minTokens: 50_000, perks: RECON_PERKS },
  { key: "tier-2", rank: 2, name: "Recon II", group: "Recon Ladder", minTokens: 100_000, perks: RECON_PERKS },
  { key: "tier-3", rank: 3, name: "Recon III", group: "Recon Ladder", minTokens: 150_000, perks: RECON_PERKS },
  { key: "tier-4", rank: 4, name: "Recon IV", group: "Recon Ladder", minTokens: 200_000, perks: RECON_PERKS },
  { key: "tier-5", rank: 5, name: "Recon V", group: "Recon Ladder", minTokens: 250_000, perks: RECON_PERKS },
  { key: "tier-6", rank: 6, name: "Recon VI", group: "Recon Ladder", minTokens: 300_000, perks: RECON_PERKS },
  { key: "tier-7", rank: 7, name: "Operator I", group: "Operator Ladder", minTokens: 400_000, perks: OPERATOR_PERKS },
  { key: "tier-8", rank: 8, name: "Operator II", group: "Operator Ladder", minTokens: 500_000, perks: OPERATOR_PERKS },
  { key: "tier-9", rank: 9, name: "Operator III", group: "Operator Ladder", minTokens: 600_000, perks: OPERATOR_PERKS },
  { key: "tier-10", rank: 10, name: "Operator IV", group: "Operator Ladder", minTokens: 700_000, perks: OPERATOR_PERKS },
  { key: "tier-11", rank: 11, name: "Operator V", group: "Operator Ladder", minTokens: 800_000, perks: OPERATOR_PERKS },
  { key: "tier-12", rank: 12, name: "Operator VI", group: "Operator Ladder", minTokens: 900_000, perks: OPERATOR_PERKS },
  {
    key: "tier-13",
    rank: 13,
    name: "Quant Sentinel",
    group: "Quant Sentinel",
    minTokens: QUANT_PROTOCOL_MIN_TOKENS,
    perks: "Quant Protocol bot on TradeLocker Desktop · full preset and config vault",
  },
  {
    key: "tier-14",
    rank: 14,
    name: "Apex Commander",
    group: "Apex Commander",
    minTokens: 5_000_000,
    perks: "Priority onboarding · custom equity sizing review",
  },
  {
    key: "tier-15",
    rank: 15,
    name: "Obsidian Sovereign",
    group: "Obsidian Sovereign",
    minTokens: 10_000_000,
    perks: "Direct founding engineering room · beta requests",
  },
];

/** Balance below the first rung. Free scans, no rank. */
export const PUBLIC_RECON: LadderTierView = {
  key: "public-recon",
  rank: 0,
  name: "Public Recon",
  group: "Unranked",
  minTokens: 0,
  perks: "Free scans and the public status feed. Hold 50,000 $TRIPWIRE to enter the ladder.",
};

export function tierForBalance(balanceTokens: number): TierView {
  const safeBalance = Number.isFinite(balanceTokens) ? Math.max(0, balanceTokens) : 0;

  let current: LadderTierView | null = null;
  for (const tier of TIER_LADDER) {
    if (safeBalance >= tier.minTokens) current = tier;
  }

  const base = current ?? PUBLIC_RECON;
  const nextTier = TIER_LADDER.find((tier) => tier.minTokens > base.minTokens) ?? null;
  const next: NextTierView | null = nextTier
    ? {
        key: nextTier.key,
        rank: nextTier.rank,
        name: nextTier.name,
        group: nextTier.group,
        minTokens: nextTier.minTokens,
        perks: nextTier.perks,
        tokensNeeded: Math.max(0, nextTier.minTokens - safeBalance),
      }
    : null;

  return {
    key: base.key,
    rank: base.rank,
    name: base.name,
    group: base.group,
    minTokens: base.minTokens,
    perks: base.perks,
    next,
    quant: {
      rank: 13,
      minTokens: QUANT_PROTOCOL_MIN_TOKENS,
      tokensAway: Math.max(0, QUANT_PROTOCOL_MIN_TOKENS - safeBalance),
      unlocked: safeBalance >= QUANT_PROTOCOL_MIN_TOKENS,
    },
  };
}

function rankForTier(tier: TierKey): number {
  if (tier === "public-recon") return 0;
  return TIER_LADDER.find((entry) => entry.key === tier)?.rank ?? 0;
}

/** Tier 6 / 300,000 — Quicksilver alert desk and full scanner report. */
export function tierUnlocksSignalDesk(tier: TierKey): boolean {
  return rankForTier(tier) >= 6;
}

/** Tier 1 / 50,000 — weekly session and volatility drops. */
export function tierUnlocksAlertFeed(tier: TierKey): boolean {
  return rankForTier(tier) >= 1;
}

/** Tier 13 / 1,000,000 — Quant Protocol claim and the preset and config vault. */
export function tierUnlocksQuantVault(tier: TierKey): boolean {
  return rankForTier(tier) >= 13;
}

/**
 * Quicksilver Quant Protocol access. One gate only: hold 1,000,000 $TRIPWIRE
 * (Tier 13, Quant Sentinel) in the wallet. Hourly Sector Control round wins,
 * burns, and badges never grant it.
 */
export function hasQuantProtocolAccess(input: {
  balanceTokens: number;
  tierRank: number;
}): boolean {
  return (
    Number.isFinite(input.balanceTokens) &&
    input.balanceTokens >= QUANT_PROTOCOL_MIN_TOKENS &&
    input.tierRank >= 13
  );
}

/**
 * Configs, presets, and config previews are locked to wallets that clear both
 * bars: the 1,000,000 $TRIPWIRE holding (Tier 13+) and active Quant Protocol
 * access. Nothing else in the terminal — including a Sector Commander round win
 * — can open them.
 */
export function hasQuantConfigAccess(input: {
  tier: TierView;
  balanceTokens: number;
}): boolean {
  return (
    hasQuantProtocolAccess({ balanceTokens: input.balanceTokens, tierRank: input.tier.rank }) &&
    tierUnlocksQuantVault(input.tier.key) &&
    input.tier.quant.unlocked
  );
}
