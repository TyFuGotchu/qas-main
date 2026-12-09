export type TierRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

/** Rank 0 is unranked free access; ranks 1-15 are the holding ladder. */
export type TierKey = "public-recon" | `tier-${TierRank}`;

export type BadgeKey = "iron-hands" | "supply-reaper" | "rug-dodger";

export type RiskLevel = "low" | "moderate" | "high" | "critical";

export type FlagSeverity = "critical" | "high" | "medium" | "low" | "good";

export type PledgeStatus = "ACTIVE" | "COMPLETED" | "BROKEN";

export interface RiskFlag {
  key: string;
  label: string;
  detail: string;
  severity: FlagSeverity;
  points: number;
}

export type LpVenue = "uniswap-v4" | "standard" | "unknown";

export interface TokenMetrics {
  name: string | null;
  symbol: string | null;
  decimals: number;
  totalSupply: string | null;
  holderCount: number | null;
  buyTaxPct: number | null;
  sellTaxPct: number | null;
  lpLockedPct: number | null;
  /** Where the deepest pool lives, so v4 NFT positions are not read as unlocked ERC-20 LP. */
  lpVenue: LpVenue;
  ownerAddress: string | null;
  creatorAddress: string | null;
  verifiedSource: boolean | null;
  proxy: boolean | null;
  contractName: string | null;
  isContract: boolean;
  honeypot: boolean | null;
  canBuy: boolean | null;
  canSellAll: boolean | null;
}

export interface ScanResult {
  address: string;
  chainId: number;
  score: number;
  level: RiskLevel;
  verdict: string;
  flags: RiskFlag[];
  metrics: TokenMetrics;
  sources: {
    goplus: boolean;
    basescan: boolean;
    rpc: boolean;
  };
  warnings: string[];
  scannedAt: string;
  shareText: string;
  shareUrl: string;
}

export interface MarketSummary {
  priceUsd: string | null;
  liquidityUsd: number | null;
  volume24h: number | null;
  priceChange24h: number | null;
  fdv: number | null;
  pairAddress: string | null;
  dexId: string | null;
  url: string | null;
  updatedAt: string;
}

export interface MarketResponse {
  ok: boolean;
  market: MarketSummary | null;
  error?: string;
}

export interface PledgeView {
  id: string;
  durationDays: number;
  status: PledgeStatus;
  startedAt: string;
  endsAt: string;
  startingBalance: string;
  brokenAt: string | null;
  brokenReason: string | null;
  completedAt: string | null;
  lastCheckedAt: string | null;
}

export interface LadderTierView {
  key: TierKey;
  rank: number;
  name: string;
  group: string;
  minTokens: number;
  perks: string;
}

export interface NextTierView {
  key: TierKey;
  rank: number;
  name: string;
  group: string;
  minTokens: number;
  perks: string;
  tokensNeeded: number;
}

export interface TierView {
  key: TierKey;
  rank: number;
  name: string;
  group: string;
  minTokens: number;
  perks: string;
  next: NextTierView | null;
  /** Tier 13 / 1,000,000 $TRIPWIRE — Quant Protocol access and the preset vault. */
  quant: {
    rank: number;
    minTokens: number;
    tokensAway: number;
    unlocked: boolean;
  };
}

export interface EarnedBadge {
  key: string;
  earnedAt: string;
}

export interface WalletResponse {
  ok: boolean;
  wallet: string;
  balance: string;
  rawBalance: string;
  decimals: number;
  symbol: string;
  tier: TierView;
  badges: EarnedBadge[];
  pledges: PledgeView[];
  burned: string;
  /** Hourly C3 rounds won in Tripwire Sector Control. */
  sectorWins: number;
  canAccessSignals: boolean;
  rpc: boolean;
  error?: string;
}

export interface ScanResponse {
  ok: boolean;
  scan?: ScanResult;
  error?: string;
}

export interface PledgeResponse {
  ok: boolean;
  pledge?: PledgeView;
  pledges?: PledgeView[];
  badges?: EarnedBadge[];
  message?: string;
  error?: string;
}

export interface BurnResponse {
  ok: boolean;
  txHash?: string;
  amount?: string;
  totalBurned?: string;
  badges?: EarnedBadge[];
  alreadyRecorded?: boolean;
  error?: string;
}

export interface SignalRow {
  id: string;
  asset: string;
  direction: string;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  timestamp: string;
  status: string;
  confluenceScore?: number;
  reason?: string;
}

export type WireState = "armed" | "caution";

export interface StatusLayer {
  key: "onchain" | "regime";
  title: string;
  state: WireState;
  headline: string;
  detail: string;
  lines: string[];
}

export interface TripwireStatusResponse {
  ok: boolean;
  generatedAt: string;
  onchain: StatusLayer;
  regime: StatusLayer;
  error?: string;
}

export interface SignalsResponse {
  ok: boolean;
  tier?: TierView;
  signals?: SignalRow[];
  code?: string;
  error?: string;
}
