export type DropAsset = "USDC" | "ETH";
export type DropMode = "all" | "rain";
export type DropTimerKey = "10m" | "1h" | "24h";
export type DropLockKind = "none" | "question";
export type DropStatus = "open" | "expired" | "depleted";

export interface DropClaimRecord {
  wallet: string | null;
  amount: number;
  claimedAt: number;
}

/** Server-side drop record. The secret and answer are only ever stored hashed. */
export interface DropRecord {
  id: string;
  asset: DropAsset;
  amount: number;
  mode: DropMode;
  maxClaims: number;
  timerKey: DropTimerKey;
  createdAt: number;
  expiresAt: number;
  lockKind: DropLockKind;
  question: string | null;
  answerHash: string | null;
  secretHash: string;
  claimedAmount: number;
  claims: DropClaimRecord[];
}

/** Public projection — no hashes leave the server. */
export interface DropView {
  id: string;
  asset: DropAsset;
  amount: number;
  mode: DropMode;
  maxClaims: number;
  timerKey: DropTimerKey;
  createdAt: number;
  expiresAt: number;
  status: DropStatus;
  lock: { kind: DropLockKind; question: string | null };
  remaining: number;
  claimedAmount: number;
  claimCount: number;
  holdersRemaining: number;
}

export type DuelAsset = "BTC" | "ETH" | "SOL" | "BASE" | "CUSTOM";
export type DuelCondition = "above" | "below";
export type DuelStatus = "open" | "matched" | "settled" | "expired";

export interface DuelRecord {
  id: string;
  asset: DuelAsset;
  customAsset: string | null;
  condition: DuelCondition;
  targetPrice: number;
  stakeUsdc: number;
  createdAt: number;
  expiresAt: number;
  acceptDeadline: number;
  acceptedAt: number | null;
}

export interface DuelView {
  id: string;
  asset: DuelAsset;
  assetLabel: string;
  customAsset: string | null;
  condition: DuelCondition;
  targetPrice: number;
  stakeUsdc: number;
  potUsdc: number;
  createdAt: number;
  expiresAt: number;
  acceptDeadline: number;
  acceptedAt: number | null;
  status: DuelStatus;
}

export interface JackpotState {
  potUsd: number;
  potEth: number;
  potUsdc: number;
  cycleEndsAt: number;
  cycleIndex: number;
  cycleProgress: number;
  odds: number;
  goldenLinkActive: boolean;
  updatedAt: number;
}
