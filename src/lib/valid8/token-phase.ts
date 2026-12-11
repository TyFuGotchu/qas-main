export type TokenPhase = "unset" | "minted" | "live";

/** Address set and now before LAUNCH_AT is minted. Address set and now at or after LAUNCH_AT is live. */
export function tokenPhaseAt(address: string, launchAt: string, now: number): TokenPhase {
  if (!address.trim()) return "unset";
  const start = Date.parse(launchAt);
  if (!launchAt.trim() || !Number.isFinite(start) || now < start) return "minted";
  return "live";
}
