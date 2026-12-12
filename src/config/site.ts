/**
 * Site-wide flags. Empty strings hide the matching link.
 * FEATURE_AFFILIATES and FEATURE_DROPX default off.
 */

import { tokenPhaseAt, type TokenPhase } from "@/lib/valid8/token-phase";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://quicksilveralgo.com";

export const CONTACT_EMAIL = (process.env.CONTACT_EMAIL ?? "").trim();

/** Leave empty to hide Community everywhere. Placeholder: a future community URL. */
export const COMMUNITY_URL = (process.env.COMMUNITY_URL ?? "").trim();

/** Leave empty to hide Farcaster. */
export const FARCASTER_URL = (process.env.FARCASTER_URL ?? "").trim();

export const FEATURE_AFFILIATES = process.env.FEATURE_AFFILIATES === "true";
export const FEATURE_DROPX = process.env.FEATURE_DROPX === "true";

export const X_TYFU_URL = "https://x.com/tyfugotchu";
export const X_TRIPWIRE_URL = "https://x.com/tripwirescanner";
export const FARCASTER_PROFILE_URL = "https://farcaster.xyz/tyfugotchu";
export const GITHUB_REPO_URL = "https://github.com/TyFuGotchu/qas-main";
export const SUPPORT_EMAIL = "supportteam@quicksilveralgo.com";
export const VLD8_CONTRACT = "0xB0056eD040Fe446e9800ef24fF0eaa13aD6261a2";
export const VLD8_MINT_URL = "https://mint.club/token/base/VLD8";
export const VLD8_BASESCAN_URL = `https://basescan.org/token/${VLD8_CONTRACT}`;

/** Used when LAUNCH_AT is unset. Saturday Dec 12, 2026, 4:00 PM ET. */
export const DEFAULT_LAUNCH_AT = "2026-12-12T21:00:00Z";

function readEnv(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

export function tokenAddress(): string {
  return readEnv("NEXT_PUBLIC_TOKEN_ADDRESS") || readEnv("TOKEN_ADDRESS");
}

export function launchAt(): string {
  return readEnv("LAUNCH_AT") || DEFAULT_LAUNCH_AT;
}

export function companionAddress(): string {
  return readEnv("COMPANION_ADDRESS");
}

export function tokenPhase(now = Date.now()): TokenPhase {
  return tokenPhaseAt(tokenAddress(), launchAt(), now);
}

/** Public launch. A minted token before this instant stays in the coming state. */
export function tokenLaunched(now = Date.now()): boolean {
  return tokenPhase(now) === "live";
}

/** True once LAUNCH_AT has been reached. Public buy and waitlist UI follow this clock. */
export function launchReached(now = Date.now()): boolean {
  const start = Date.parse(launchAt());
  return Number.isFinite(start) && now >= start;
}

export const FOUNDING_WINDOW_MS = 48 * 60 * 60 * 1000;

export function foundingWindow(now = Date.now()): { open: boolean; endsAt: number | null; startsAt: number | null } {
  const start = Date.parse(launchAt());
  if (!Number.isFinite(start)) return { open: false, endsAt: null, startsAt: null };
  const endsAt = start + FOUNDING_WINDOW_MS;
  return { open: now >= start && now < endsAt, endsAt, startsAt: start };
}
