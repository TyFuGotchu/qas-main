/**
 * Holder tiers. Edit the token amounts here. The worker and the site both import this file.
 * A tier is the current balance only. Selling below a line drops the tier.
 */

export interface Tier {
  id: 0 | 1 | 2 | 3 | 4;
  name: string;
  minTokens: bigint;
  requestsPerMinute: number;
  freeValidationsPerDay: number;
  csvExport: boolean;
  webhooks: boolean;
  bulkLimit: number;
  customBadge: boolean;
}

export const TOKEN_DECIMALS = 18;
export const WEI_PER_TOKEN = 10n ** 18n;

export const TIERS: readonly Tier[] = [
  {
    id: 0,
    name: "Public",
    minTokens: 0n,
    requestsPerMinute: 30,
    freeValidationsPerDay: 0,
    csvExport: false,
    webhooks: false,
    bulkLimit: 0,
    customBadge: false,
  },
  {
    id: 1,
    name: "Tier 1",
    minTokens: 10_000n,
    requestsPerMinute: 120,
    freeValidationsPerDay: 5,
    csvExport: false,
    webhooks: false,
    bulkLimit: 0,
    customBadge: false,
  },
  {
    id: 2,
    name: "Tier 2",
    minTokens: 50_000n,
    requestsPerMinute: 600,
    freeValidationsPerDay: 25,
    csvExport: true,
    webhooks: true,
    bulkLimit: 0,
    customBadge: false,
  },
  {
    id: 3,
    name: "Tier 3",
    minTokens: 250_000n,
    requestsPerMinute: 1200,
    freeValidationsPerDay: 100,
    csvExport: true,
    webhooks: true,
    bulkLimit: 200,
    customBadge: false,
  },
  {
    id: 4,
    name: "Tier 4",
    minTokens: 1_000_000n,
    requestsPerMinute: 1200,
    freeValidationsPerDay: 500,
    csvExport: true,
    webhooks: true,
    bulkLimit: 1000,
    customBadge: true,
  },
] as const;

export function tokensToWei(tokens: bigint): bigint {
  return tokens * WEI_PER_TOKEN;
}

export function tierForBalance(balanceWei: bigint): Tier {
  let current: Tier = TIERS[0];
  for (const tier of TIERS) {
    if (balanceWei >= tokensToWei(tier.minTokens)) current = tier;
  }
  return current;
}

export function nextTier(current: Tier): Tier | null {
  return TIERS.find((tier) => tier.id === ((current.id + 1) as Tier["id"])) ?? null;
}

export function tokensUntilNext(balanceWei: bigint): bigint | null {
  const upcoming = nextTier(tierForBalance(balanceWei));
  if (!upcoming) return null;
  const need = tokensToWei(upcoming.minTokens) - balanceWei;
  return need > 0n ? need : 0n;
}

/** Genesis and Early show only while the wallet still holds at least 10,000 VLD8. */
export function rankRequiresHolding(): boolean {
  return (process.env.RANK_REQUIRES_HOLDING ?? "true").toLowerCase() !== "false";
}

export const RANK_HOLDING_MIN = 10_000n;

export function rankVisible(balanceWei: bigint, rank: string | null): string | null {
  if (!rank) return null;
  if (!rankRequiresHolding()) return rank;
  return balanceWei >= tokensToWei(RANK_HOLDING_MIN) ? rank : null;
}

export function holderRankName(firstRank: number | null): "Genesis" | "Early" | null {
  if (firstRank == null || firstRank < 1) return null;
  if (firstRank <= 100) return "Genesis";
  if (firstRank <= 1000) return "Early";
  return null;
}
