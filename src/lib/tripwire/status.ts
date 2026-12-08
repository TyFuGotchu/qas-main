import { TRIPWIRE_TOKEN_ADDRESS } from "./config";
import { fetchMarketSummary } from "./dexscreener";
import { scanToken } from "./scan";
import type {
  MarketSummary,
  ScanResult,
  StatusLayer,
  TripwireStatusResponse,
  WireState,
} from "./types";

// Two states only: armed or caution. The feed warns; it never issues a red
// "this token is dead" verdict, so the escalation ladder is capped by design.
// Honeypots, extreme sell tax, and zero/pulled liquidity are the most severe
// inputs here, and they surface as caution too.
const STATE_RANK: Record<WireState, number> = { armed: 0, caution: 1 };

/** Below the launch floor the on-chain layer warns, but that is still caution. */
const LIQUIDITY_FLOOR_USD = 5_000;
/** Thin, but above the floor. */
const LIQUIDITY_THIN_USD = 25_000;

const SESSIONS = [
  { key: "london", label: "London", startUtc: 7, endUtc: 16 },
  { key: "new-york", label: "New York", startUtc: 12, endUtc: 21 },
] as const;

function formatUsdCompact(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "unavailable";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatPct(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "unavailable";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function activeSessions(now: Date): string[] {
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;
  return SESSIONS.filter(
    (session) => hour >= session.startUtc && hour < session.endUtc
  ).map((session) => session.label);
}

function nextSessionWindow(now: Date): { label: string; at: Date } {
  for (let offset = 0; offset <= 7; offset += 1) {
    const candidates = SESSIONS.map((session) => ({
      label: session.label,
      at: new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate() + offset,
          session.startUtc,
          0,
          0,
          0
        )
      ),
    }))
      .filter((candidate) => {
        const day = candidate.at.getUTCDay();
        return day !== 0 && day !== 6 && candidate.at.getTime() > now.getTime();
      })
      .sort((a, b) => a.at.getTime() - b.at.getTime());

    if (candidates[0]) return candidates[0];
  }

  const monday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 7, 0, 0, 0)
  );
  while (monday.getUTCDay() !== 1) {
    monday.setUTCDate(monday.getUTCDate() + 1);
  }
  return { label: "London", at: monday };
}

function formatDistance(now: Date, target: Date): string {
  const minutes = Math.max(0, Math.round((target.getTime() - now.getTime()) / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

function buildOnchainLayer(
  scan: ScanResult | null,
  market: MarketSummary | null
): StatusLayer {
  let state: WireState = "armed";
  const reasons: string[] = [];
  const escalate = (next: WireState) => {
    if (STATE_RANK[next] > STATE_RANK[state]) state = next;
  };

  const lines: string[] = [
    `Liquidity ${formatUsdCompact(market?.liquidityUsd ?? null)} · 24h volume ${formatUsdCompact(
      market?.volume24h ?? null
    )}`,
  ];

  if (!scan) {
    escalate("caution");
    reasons.push("Contract checks did not return, so the on-chain layer cannot be cleared.");
    lines.push("Risk score unavailable · GoPlus/BaseScan did not respond");
  } else {
    const sellTax = scan.metrics.sellTaxPct;
    const lpLocked = scan.metrics.lpLockedPct;

    lines.push(
      `Risk score ${scan.score}/100 (${scan.level}) · Sell tax ${
        sellTax === null ? "unknown" : `${sellTax.toFixed(2)}%`
      }`
    );
    lines.push(
      `LP lock ${
        lpLocked === null ? "unverified" : `${lpLocked.toFixed(0)}%`
      } · Honeypot ${
        scan.metrics.honeypot === null ? "unchecked" : scan.metrics.honeypot ? "yes" : "no"
      }`
    );

    if (scan.metrics.honeypot === true) {
      escalate("caution");
      reasons.push("The sell simulation failed, which is a honeypot signature.");
    }
    if (sellTax !== null && sellTax >= 20) {
      escalate("caution");
      reasons.push(`Sell tax is ${sellTax.toFixed(2)}%, which is far beyond a normal fee.`);
    }
    if (scan.score >= 75) {
      escalate("caution");
      reasons.push(`The Tripwire Risk Score is ${scan.score}/100.`);
    }
    if (lpLocked !== null && lpLocked <= 0) {
      escalate("caution");
      reasons.push("No LP position is locked, so the pool can be pulled.");
    }
    if (scan.score >= 25) {
      escalate("caution");
      reasons.push(`The Tripwire Risk Score is ${scan.score}/100.`);
    }
  }

  if (market === null) {
    escalate("caution");
    reasons.push("DEX Screener did not return a live pair, so liquidity cannot be sized.");
  } else if (market.liquidityUsd !== null) {
    if (market.liquidityUsd <= 0) {
      escalate("caution");
      reasons.push("Liquidity has been pulled, so the pool is empty.");
    } else if (market.liquidityUsd < LIQUIDITY_FLOOR_USD) {
      escalate("caution");
      reasons.push(
        `Liquidity is only ${formatUsdCompact(
          market.liquidityUsd
        )}, under the ${formatUsdCompact(LIQUIDITY_FLOOR_USD)} launch floor.`
      );
    } else if (market.liquidityUsd < LIQUIDITY_THIN_USD) {
      escalate("caution");
      reasons.push(`Liquidity is thin at ${formatUsdCompact(market.liquidityUsd)}.`);
    }
  }

  const headline =
    state === "armed"
      ? "Base contract and liquidity clear"
      : "Contract or liquidity flag is firing";

  const detail =
    reasons.length > 0
      ? reasons.join(" ")
      : "No honeypot, tax, or LP flag is firing on $TRIPWIRE right now. The score is a gate, not a guarantee.";

  return {
    key: "onchain",
    title: "Base contract & liquidity",
    state,
    headline,
    detail,
    lines,
  };
}

function buildRegimeLayer(now: Date, market: MarketSummary | null): StatusLayer {
  const day = now.getUTCDay();
  const weekend = day === 0 || day === 6;
  const open = weekend ? [] : activeSessions(now);
  const change = market?.priceChange24h ?? null;
  const absChange = change === null ? null : Math.abs(change);
  const next = nextSessionWindow(now);

  let state: WireState = "armed";
  let headline = `${open.join(" + ")} session live`;
  let detail =
    "Session window is open. ATR-scaled stops and the per-trade risk cap still decide size.";

  if (weekend) {
    state = "caution";
    headline = "Weekend tape — CFD sessions closed";
    detail =
      "Indices, metals, and oil are not trading. $TRIPWIRE can still move 24/7 on Base, so treat any weekend move as thin liquidity.";
  } else if (open.length === 0) {
    state = "caution";
    headline = "Dead tape — between sessions";
    detail =
      "No London or New York window is open. Off-session breakouts are the ones most likely to chop, so stand down unless your plan allows it.";
  } else if (absChange !== null && absChange >= 35) {
    state = "caution";
    headline = "Volatility regime — stand down";
    detail = `$TRIPWIRE moved ${formatPct(change)} in 24h. Extreme volatility widens ATR, so the regime filter says stand down until it compresses.`;
  } else if (absChange !== null && absChange >= 15) {
    state = "caution";
    headline = "Elevated volatility inside the session";
    detail = `$TRIPWIRE moved ${formatPct(change)} in 24h. Scale risk down and widen ATR multiples before taking a setup.`;
  }

  return {
    key: "regime",
    title: "Market session & volatility",
    state,
    headline,
    detail,
    lines: [
      `London 07:00–16:00 UTC · New York 12:00–21:00 UTC`,
      `Next window: ${next.label} in ${formatDistance(now, next.at)}`,
      `$TRIPWIRE 24h move ${formatPct(change)}`,
    ],
  };
}

export async function buildTripwireStatus(): Promise<TripwireStatusResponse> {
  const now = new Date();

  const [scan, market] = await Promise.all([
    scanToken(TRIPWIRE_TOKEN_ADDRESS).catch(() => null),
    fetchMarketSummary(TRIPWIRE_TOKEN_ADDRESS).catch(() => null),
  ]);

  return {
    ok: true,
    generatedAt: now.toISOString(),
    onchain: buildOnchainLayer(scan, market),
    regime: buildRegimeLayer(now, market),
  };
}
