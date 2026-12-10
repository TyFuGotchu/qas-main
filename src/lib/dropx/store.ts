import { createHash, randomBytes } from "node:crypto";
import {
  DROPX_ACCEPT_WINDOW_MS,
  DROPX_GOLDEN_LINK_ODDS,
} from "./config";
import { formatAmount, normalizeAnswer, roundAmount } from "./format";
import type { DropRecord, DuelRecord } from "./types";

/**
 * Preview-mode store. Drops and duels live in this process only, so no database
 * migration, schema change, or deploy step is needed. Once an escrow address is
 * configured the contract is the source of truth and these records only mirror
 * the last action taken by the browser.
 */
interface DropXStore {
  drops: Map<string, DropRecord>;
  duels: Map<string, DuelRecord>;
  goldenLinks: number;
}

const globalStore = globalThis as unknown as { __dropxStore?: DropXStore };

export const dropxStore: DropXStore =
  globalStore.__dropxStore ??
  (globalStore.__dropxStore = { drops: new Map(), duels: new Map(), goldenLinks: 0 });

const ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function createId(length = 12): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  }
  return out;
}

export function createSecret(): string {
  return randomBytes(16).toString("hex");
}

export function hashSecret(id: string, secret: string): string {
  return createHash("sha256").update(`${id}:${secret}`).digest("hex");
}

export function hashAnswer(id: string, answer: string): string {
  return createHash("sha256")
    .update(`${id}:answer:${normalizeAnswer(answer)}`)
    .digest("hex");
}

export function dropRemaining(drop: DropRecord): number {
  return roundAmount(Math.max(0, drop.amount - drop.claimedAmount));
}

export function dropStatus(drop: DropRecord, now: number = Date.now()): "open" | "expired" | "depleted" {
  if (drop.claimedAmount >= drop.amount) return "depleted";
  if (now >= drop.expiresAt) return "expired";
  return "open";
}

export function claimShare(drop: DropRecord): number {
  const remaining = dropRemaining(drop);
  if (drop.mode === "all") return remaining;
  const slotsLeft = Math.max(1, drop.maxClaims - drop.claims.length);
  return roundAmount(remaining / slotsLeft);
}

/** Deterministic 1-in-500 stand-in for the on-chain prevrandao draw in preview mode. */
export function goldenLinkHit(input: string): boolean {
  const digest = createHash("sha256").update(input).digest();
  const draw = digest.readUInt32BE(0) % DROPX_GOLDEN_LINK_ODDS;
  if (draw === 0) dropxStore.goldenLinks += 1;
  return draw === 0;
}

export function duelPot(stake: number, matched: boolean): number {
  return matched ? roundAmount(stake * 2, 2) : roundAmount(stake, 2);
}

export function duelSettlementRule(record: DuelRecord): string {
  const direction = record.condition === "above" ? "above" : "below";
  return `At the ${new Date(record.expiresAt).toISOString()} expiration, the decentralized price feed must print ${direction} the target. The matching side wins both stakes; a tie refunds both sides.`;
}

export function createDuelRecord(input: {
  asset: DuelRecord["asset"];
  customAsset: string | null;
  condition: DuelRecord["condition"];
  targetPrice: number;
  stakeUsdc: number;
  expiresAt: number;
  now?: number;
}): DuelRecord {
  const now = input.now ?? Date.now();
  return {
    id: createId(10),
    asset: input.asset,
    customAsset: input.customAsset,
    condition: input.condition,
    targetPrice: input.targetPrice,
    stakeUsdc: input.stakeUsdc,
    createdAt: now,
    expiresAt: input.expiresAt,
    acceptDeadline: now + DROPX_ACCEPT_WINDOW_MS,
    acceptedAt: null,
  };
}

export function describeSplit(drop: DropRecord): string {
  if (drop.mode === "all") return "First click takes all";
  return `Rain split · ${drop.maxClaims} winners · ${formatAmount(claimShare(drop), drop.asset)} ${drop.asset} each`;
}
