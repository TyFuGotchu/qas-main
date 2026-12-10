import type { JackpotState } from "./types";
import { DROPX_GOLDEN_LINK_ODDS } from "./config";

/**
 * Progressive jackpot math. Pure and isomorphic so the header can tick between
 * polls without another request: the client and the API agree on this function.
 */
const EPOCH_MS = Date.UTC(2026, 0, 1);
export const JACKPOT_CYCLE_MS = 15 * 60 * 1000;

const SEED_POT_USD = 12_480.55;
const GROWTH_PER_CYCLE_USD = 0.42;
const ETH_USD_REFERENCE = 3_050;

export function jackpotState(now: number = Date.now()): JackpotState {
  const elapsed = Math.max(0, now - EPOCH_MS);
  const cycleIndex = Math.floor(elapsed / JACKPOT_CYCLE_MS);
  const cycleProgress = (elapsed % JACKPOT_CYCLE_MS) / JACKPOT_CYCLE_MS;
  const potUsd =
    SEED_POT_USD + (cycleIndex + cycleProgress) * GROWTH_PER_CYCLE_USD;

  return {
    potUsd: round(potUsd, 4),
    potUsdc: round(potUsd, 2),
    potEth: round(potUsd / ETH_USD_REFERENCE, 6),
    cycleEndsAt: EPOCH_MS + (cycleIndex + 1) * JACKPOT_CYCLE_MS,
    cycleIndex,
    cycleProgress: round(cycleProgress, 6),
    odds: DROPX_GOLDEN_LINK_ODDS,
    goldenLinkActive: true,
    updatedAt: now,
  };
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** MM:SS, clamped at zero. */
export function formatCountdown(msLeft: number): string {
  const total = Math.max(0, Math.floor(msLeft / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
