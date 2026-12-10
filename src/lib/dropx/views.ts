import type { DropRecord, DropView, DuelRecord, DuelView } from "./types";
import { duelPot, dropRemaining, dropStatus } from "./store";

const DUEL_NAMES: Record<DuelRecord["asset"], string> = {
  BTC: "BTC",
  ETH: "ETH",
  SOL: "SOL",
  BASE: "BASE",
  CUSTOM: "Custom",
};

export function toDropView(drop: DropRecord, now: number = Date.now()): DropView {
  return {
    id: drop.id,
    asset: drop.asset,
    amount: drop.amount,
    mode: drop.mode,
    maxClaims: drop.maxClaims,
    timerKey: drop.timerKey,
    createdAt: drop.createdAt,
    expiresAt: drop.expiresAt,
    status: dropStatus(drop, now),
    lock: { kind: drop.lockKind, question: drop.question },
    remaining: dropRemaining(drop),
    claimedAmount: drop.claimedAmount,
    claimCount: drop.claims.length,
    holdersRemaining: drop.mode === "all" ? 1 : Math.max(0, drop.maxClaims - drop.claims.length),
  };
}

export function toDuelView(record: DuelRecord, now: number = Date.now()): DuelView {
  const matched = record.acceptedAt !== null;
  let status: DuelView["status"] = "open";
  if (matched && now >= record.expiresAt) status = "settled";
  else if (matched) status = "matched";
  else if (now >= record.acceptDeadline) status = "expired";

  return {
    id: record.id,
    asset: record.asset,
    assetLabel:
      record.asset === "CUSTOM" && record.customAsset
        ? record.customAsset
        : DUEL_NAMES[record.asset],
    customAsset: record.customAsset,
    condition: record.condition,
    targetPrice: record.targetPrice,
    stakeUsdc: record.stakeUsdc,
    potUsdc: duelPot(record.stakeUsdc, matched),
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    acceptDeadline: record.acceptDeadline,
    acceptedAt: record.acceptedAt,
    status,
  };
}
