import { TRIPWIRE_SITE_URL, TRIPWIRE_X_HANDLE } from "./config";
import type { RiskLevel } from "./types";

export function buildShareText(input: {
  address: string;
  score: number;
  level: RiskLevel;
  siteUrl?: string;
}): string {
  const site = (input.siteUrl ?? TRIPWIRE_SITE_URL).replace(/\/+$/, "");
  return [
    `Scanned ${input.address} on Base with ${TRIPWIRE_X_HANDLE}.`,
    "",
    `Tripwire Risk Score: ${input.score}/100 (${input.level.toUpperCase()})`,
    "",
    `Check any Base token before you buy: ${site}/tripwire`,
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
  siteUrl?: string;
}): string {
  const site = (input.siteUrl ?? TRIPWIRE_SITE_URL).replace(/\/+$/, "");
  const lines = [
    input.rank > 0
      ? `My Tripwire rank: Tier ${input.rank} of 15 · ${input.tierName}`
      : `My Tripwire rank: Public Recon · ${input.tierName}`,
    `${input.balance} $TRIPWIRE verified on Base`,
  ];

  if (input.badges.length > 0) {
    lines.push(`Badges: ${input.badges.join(" · ")}`);
  }

  lines.push("", `Scan any Base token before you buy with ${TRIPWIRE_X_HANDLE}: ${site}/tripwire`);
  return lines.join("\n");
}
