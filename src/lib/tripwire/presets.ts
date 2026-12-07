export interface PresetTemplate {
  instrument: string;
  name: string;
  atr: {
    timeframe: string;
    period: number;
    stopMultiple: number;
    targetMultiple: number;
    note: string;
  };
  session: {
    windowsUtc: string[];
    avoid: string;
  };
  risk: {
    riskPerTradePct: number;
    maxOpenRiskPct: number;
    dailyStopPct: number;
  };
  note: string;
}

/** Holder-only starting points. Copy into TradeLocker presets, then verify on your own data. */
export const TRIPWIRE_PRESETS: readonly PresetTemplate[] = [
  {
    instrument: "NAS100",
    name: "US Tech index",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.3,
      targetMultiple: 2.6,
      note: "Recompute ATR at the New York open; scale out at 1R if the tape chops.",
    },
    session: {
      windowsUtc: ["13:30-20:00"],
      avoid: "First 5 minutes after the cash open and the 20:00 UTC close.",
    },
    risk: { riskPerTradePct: 0.5, maxOpenRiskPct: 1.5, dailyStopPct: 2 },
    note: "Trends hard on risk-on tape; cut size when the session opens inside the prior day range.",
  },
  {
    instrument: "US30",
    name: "Dow index",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.5,
      targetMultiple: 3,
      note: "Wider stops than NAS100 because the index prints larger intraday swings.",
    },
    session: {
      windowsUtc: ["13:30-20:00"],
      avoid: "US data releases in the first hour of the session.",
    },
    risk: { riskPerTradePct: 0.4, maxOpenRiskPct: 1.2, dailyStopPct: 2 },
    note: "Fewer, larger moves. One setup per session is normal; do not force a second.",
  },
  {
    instrument: "XAUUSD",
    name: "Gold",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.2,
      targetMultiple: 2.4,
      note: "Tighten stops when the London-NY overlap expands ATR above its 20-session average.",
    },
    session: {
      windowsUtc: ["07:00-16:00", "12:00-20:00"],
      avoid: "30 minutes either side of US CPI, NFP, and FOMC.",
    },
    risk: { riskPerTradePct: 0.5, maxOpenRiskPct: 1.5, dailyStopPct: 2 },
    note: "Macro-driven. Respect event volatility instead of trading through it.",
  },
  {
    instrument: "XAGUSD",
    name: "Silver",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.4,
      targetMultiple: 2.8,
      note: "Silver's ATR expands faster than gold's; re-read it before every entry.",
    },
    session: {
      windowsUtc: ["07:00-16:00"],
      avoid: "Late New York, when spreads widen and the range collapses.",
    },
    risk: { riskPerTradePct: 0.4, maxOpenRiskPct: 1.2, dailyStopPct: 2 },
    note: "Thinner book than gold. Size down, not up, when the spread doubles.",
  },
  {
    instrument: "USDCAD",
    name: "US Dollar / Canadian Dollar",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.1,
      targetMultiple: 2.2,
      note: "Mean-reverts more than the indices; take partials at 1R more readily.",
    },
    session: {
      windowsUtc: ["12:00-20:00"],
      avoid: "08:30 and 10:30 ET data windows, including oil inventories.",
    },
    risk: { riskPerTradePct: 0.4, maxOpenRiskPct: 1.2, dailyStopPct: 2 },
    note: "Oil-correlated. Check crude direction before committing to a USD/CAD breakout.",
  },
  {
    instrument: "US Oil",
    name: "WTI crude",
    atr: {
      timeframe: "M15",
      period: 14,
      stopMultiple: 1.6,
      targetMultiple: 3.2,
      note: "Largest ATR multiple of the set. No entry when ATR is above its 20-session high.",
    },
    session: {
      windowsUtc: ["14:00-19:30"],
      avoid: "Wednesday 10:30 ET EIA report and OPEC headline windows.",
    },
    risk: { riskPerTradePct: 0.3, maxOpenRiskPct: 1, dailyStopPct: 1.5 },
    note: "Headline risk dominates. The daily stop is tighter than the other instruments for a reason.",
  },
] as const;

export function presetTemplate(preset: PresetTemplate): string {
  return `${JSON.stringify(preset, null, 2)}\n`;
}

export function presetsBundle(): string {
  return `${JSON.stringify(
    {
      source: "Tripwire Terminal · Quicksilver Algo Systems",
      rule: "Starting points only. Verify ATR and session windows on your own charts before trading.",
      presets: TRIPWIRE_PRESETS,
    },
    null,
    2
  )}\n`;
}
