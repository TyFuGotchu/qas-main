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
