import type { DropAsset, DropTimerKey, DuelAsset, DuelCondition } from "./types";

export function roundAmount(value: number, decimals = 6): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatAmount(value: number, asset: DropAsset | "USDC"): string {
  if (!Number.isFinite(value)) return "0";
  const decimals = asset === "USDC" ? 2 : 6;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: asset === "USDC" ? 2 : 0,
    maximumFractionDigits: decimals,
  });
}

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return "$0.00";
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function shortAddress(address: string | null, size = 4): string {
  if (!address) return "—";
  if (address.length <= size * 2 + 2) return address;
  return `${address.slice(0, size + 2)}…${address.slice(-size)}`;
}

export function msLeft(target: number, now: number = Date.now()): number {
  return Math.max(0, target - now);
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return "expired";
  const seconds = Math.floor(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m ${seconds % 60}s`;
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function isDropAsset(value: unknown): value is DropAsset {
  return value === "USDC" || value === "ETH";
}

export function isDuelCondition(value: unknown): value is DuelCondition {
  return value === "above" || value === "below";
}

const DUEL_ASSET_KEYS: DuelAsset[] = ["BTC", "ETH", "SOL", "BASE", "CUSTOM"];

export function isDuelAsset(value: unknown): value is DuelAsset {
  return typeof value === "string" && DUEL_ASSET_KEYS.includes(value as DuelAsset);
}

const TIMER_KEYS: DropTimerKey[] = ["10m", "1h", "24h"];

export function isDropTimerKey(value: unknown): value is DropTimerKey {
  return typeof value === "string" && TIMER_KEYS.includes(value as DropTimerKey);
}

export function isEvmAddress(value: unknown): value is `0x${string}` {
  return typeof value === "string" && /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

/** Trivia answers are compared case- and punctuation-insensitively. */
export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
