/**
 * Site-wide flags. Empty strings hide the matching link.
 * FEATURE_AFFILIATES and FEATURE_DROPX default off.
 */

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

export const TOKEN_ADDRESS = (process.env.NEXT_PUBLIC_TOKEN_ADDRESS || process.env.TOKEN_ADDRESS || "").trim();
export const LAUNCH_AT = (process.env.LAUNCH_AT ?? "").trim();
export const FOUNDING_WINDOW_MS = 48 * 60 * 60 * 1000;

export function tokenLaunched(): boolean {
  return TOKEN_ADDRESS.length > 0;
}

export function foundingWindow(now = Date.now()): { open: boolean; endsAt: number | null } {
  if (!LAUNCH_AT) return { open: false, endsAt: null };
  const start = Date.parse(LAUNCH_AT);
  if (!Number.isFinite(start)) return { open: false, endsAt: null };
  const endsAt = start + FOUNDING_WINDOW_MS;
  return { open: now >= start && now < endsAt, endsAt };
}
