import { TRIPWIRE_PUBLIC_URL, TRIPWIRE_X_HANDLE } from "./config";
import type { RiskLevel } from "./types";

/**
 * Every share string ends with the canonical production URL. The request origin
 * and NEXT_PUBLIC_* values are deliberately ignored so a local or preview build
 * can never post a localhost link.
 */
const SHARE_URL = TRIPWIRE_PUBLIC_URL;

export function buildShareText(input: {
  address: string;
  score: number;
  level: RiskLevel;
}): string {
  return [
    `Scanned ${input.address} on Base with ${TRIPWIRE_X_HANDLE}.`,
    "",
    `Tripwire Risk Score: ${input.score}/100 (${input.level.toUpperCase()})`,
    "",
    `Check any Base token before you buy: ${SHARE_URL}`,
  ].join("\n");
}

export function buildShareUrl(text: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

/** Rank card copy. No price, no return, no financial claim — rank and badges only. */
export function buildRankShareText(input: {
  rank: number;
  tierName: string;
  balance: string;
  badges: string[];
}): string {
  const lines = [
    input.rank > 0
      ? `My Tripwire rank: Tier ${input.rank} of 15 · ${input.tierName}`
      : `My Tripwire rank: Public Recon · ${input.tierName}`,
    `${input.balance} $TRIPWIRE verified on Base`,
  ];

  if (input.badges.length > 0) {
    lines.push(`Badges: ${input.badges.join(" · ")}`);
  }

  lines.push("", `Scan any Base token before you buy with ${TRIPWIRE_X_HANDLE}: ${SHARE_URL}`);
  return lines.join("\n");
}

/** Sector Control capture copy. Territory and round only — no payout claim. */
export function buildTerritoryShareText(input: {
  tileId: string;
  roundNumber: number;
  shield: number;
}): string {
  return [
    `Sector ${input.tileId} is mine on Tripwire Sector Control · Round #${input.roundNumber}`,
    `${Math.round(input.shield).toLocaleString("en-US")} $TRIPWIRE shield on Base`,
    "",
    `Hold C3 when the hour closes to take Commander. ${TRIPWIRE_X_HANDLE}: ${SHARE_URL}`,
  ].join("\n");
}
