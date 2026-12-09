import { LP_V4_STATUS_LABEL } from "./config";
import type { LpVenue, RiskFlag, RiskLevel, TokenMetrics } from "./types";

export interface RiskInput {
  honeypot: boolean | null;
  cannotBuy: boolean | null;
  cannotSellAll: boolean | null;
  buyTaxPct: number | null;
  sellTaxPct: number | null;
  openSource: boolean | null;
  proxy: boolean | null;
  mintable: boolean | null;
  ownerChangeBalance: boolean | null;
  hiddenOwner: boolean | null;
  canTakeBackOwnership: boolean | null;
  selfdestruct: boolean | null;
  transferPausable: boolean | null;
  blacklist: boolean | null;
  tradingCooldown: boolean | null;
  antiWhaleModifiable: boolean | null;
  holderCount: number | null;
  lpLockedPct: number | null;
  /** "uniswap-v4" means liquidity is an NFT position that LP lock data cannot read. */
  lpVenue?: LpVenue;
  verifiedSource: boolean | null;
  creatorIsOwner: boolean | null;
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
  verdict: string;
  flags: RiskFlag[];
}

const SEVERITY_ORDER: Record<RiskFlag["severity"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  good: 4,
};

function levelForScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "moderate";
  return "low";
}

function verdictForLevel(level: RiskLevel): string {
  switch (level) {
    case "critical":
      return "Critical risk. At least one check says a buyer can be trapped. Do not trade this without an independent review.";
    case "high":
      return "High risk. Several contract powers can change the trade after you enter.";
    case "moderate":
      return "Moderate risk. Some flags are present. Keep size small and read every line.";
    case "low":
      return "Low risk on the checks that ran. That is not a safety guarantee and not a buy signal.";
  }
}

export function computeRisk(input: RiskInput): RiskResult {
  const flags: RiskFlag[] = [];
  let score = 0;

  const add = (flag: RiskFlag) => {
    flags.push(flag);
    score += flag.points;
  };

  if (input.honeypot === true) {
    add({
      key: "honeypot",
      label: "Honeypot",
      detail: "The buy path works and the sell path fails in simulation.",
      severity: "critical",
      points: 60,
    });
  }

  if (input.cannotSellAll === true) {
    add({
      key: "cannot-sell-all",
      label: "Sell cap",
      detail: "The contract blocks selling the full balance.",
      severity: "high",
      points: 25,
    });
  }

  if (input.cannotBuy === true) {
    add({
      key: "cannot-buy",
      label: "Buy blocked",
      detail: "The contract blocks buys for ordinary wallets.",
      severity: "high",
      points: 20,
    });
  }

  const sellTax = input.sellTaxPct ?? 0;
  if (sellTax >= 50) {
    add({
      key: "sell-tax-extreme",
      label: "Extreme sell tax",
      detail: `Sell tax is ${sellTax.toFixed(2)}%. An exit returns almost nothing.`,
      severity: "critical",
      points: 35,
    });
  } else if (sellTax >= 20) {
    add({
      key: "sell-tax-very-high",
      label: "Very high sell tax",
      detail: `Sell tax is ${sellTax.toFixed(2)}%, far above a normal fee.`,
      severity: "high",
      points: 25,
    });
  } else if (sellTax >= 10) {
    add({
      key: "sell-tax-high",
      label: "High sell tax",
      detail: `Sell tax is ${sellTax.toFixed(2)}%.`,
      severity: "medium",
      points: 15,
    });
  } else if (sellTax >= 5) {
    add({
      key: "sell-tax",
      label: "Sell tax",
      detail: `Sell tax is ${sellTax.toFixed(2)}%.`,
      severity: "low",
      points: 7,
    });
  }

  const buyTax = input.buyTaxPct ?? 0;
  if (buyTax >= 50) {
    add({
      key: "buy-tax-extreme",
      label: "Extreme buy tax",
      detail: `Buy tax is ${buyTax.toFixed(2)}%.`,
      severity: "critical",
      points: 30,
    });
  } else if (buyTax >= 20) {
    add({
      key: "buy-tax-very-high",
      label: "Very high buy tax",
      detail: `Buy tax is ${buyTax.toFixed(2)}%.`,
      severity: "high",
      points: 20,
    });
  } else if (buyTax >= 10) {
    add({
      key: "buy-tax-high",
      label: "High buy tax",
      detail: `Buy tax is ${buyTax.toFixed(2)}%.`,
      severity: "medium",
      points: 12,
    });
  } else if (buyTax >= 5) {
    add({
      key: "buy-tax",
      label: "Buy tax",
      detail: `Buy tax is ${buyTax.toFixed(2)}%.`,
      severity: "low",
      points: 5,
    });
  }

  if (input.ownerChangeBalance === true) {
    add({
      key: "owner-change-balance",
      label: "Owner can move balances",
      detail: "The owner can edit holder balances directly.",
      severity: "critical",
      points: 18,
    });
  }

  if (input.selfdestruct === true) {
    add({
      key: "selfdestruct",
      label: "Self-destruct",
      detail: "The contract can be destroyed, removing the token logic.",
      severity: "high",
      points: 20,
    });
  }

  if (input.hiddenOwner === true) {
    add({
      key: "hidden-owner",
      label: "Hidden owner",
      detail: "The contract keeps an owner the public interface does not show.",
      severity: "high",
      points: 15,
    });
  }

  if (input.canTakeBackOwnership === true) {
    add({
      key: "take-back-ownership",
      label: "Ownership can be reclaimed",
      detail: "A renounced owner can be reinstated.",
      severity: "high",
      points: 12,
    });
  }

  if (input.openSource === false) {
    add({
      key: "unverified-code",
      label: "Unverified code",
      detail: "The contract source is not published, so the checks read bytecode and simulation only.",
      severity: "medium",
      points: 12,
    });
  }

  if (input.proxy === true) {
    add({
      key: "proxy",
      label: "Upgradeable proxy",
      detail: "The logic behind this address can be replaced after your scan.",
      severity: "medium",
      points: 8,
    });
  }

  if (input.mintable === true) {
    add({
      key: "mintable",
      label: "Mintable supply",
      detail: "The owner can create new tokens and dilute holders.",
      severity: "medium",
      points: 8,
    });
  }

  if (input.transferPausable === true) {
    add({
      key: "pausable",
      label: "Transfers can be paused",
      detail: "The owner can pause transfers, which can close the exit.",
      severity: "medium",
      points: 8,
    });
  }

  if (input.blacklist === true) {
    add({
      key: "blacklist",
      label: "Blacklist function",
      detail: "The owner can block individual wallets from trading.",
      severity: "low",
      points: 5,
    });
  }

  if (input.antiWhaleModifiable === true) {
    add({
      key: "anti-whale",
      label: "Modifiable max wallet",
      detail: "Trade limits can be changed to trap a position.",
      severity: "low",
      points: 5,
    });
  }

  if (input.tradingCooldown === true) {
    add({
      key: "cooldown",
      label: "Trading cooldown",
      detail: "A cooldown can block a second trade, including a sell.",
      severity: "low",
      points: 4,
    });
  }

  if (input.creatorIsOwner === true) {
    add({
      key: "creator-is-owner",
      label: "Deployer still owns it",
      detail: "The deployer wallet keeps admin rights over the contract.",
      severity: "low",
      points: 4,
    });
  }

  if (input.holderCount !== null && input.holderCount < 50) {
    add({
      key: "few-holders",
      label: "Few holders",
      detail: `Only ${input.holderCount} holders. Thin distribution makes an exit harder.`,
      severity: "low",
      points: 6,
    });
  } else if (input.holderCount !== null && input.holderCount < 200) {
    add({
      key: "thin-holders",
      label: "Thin holder base",
      detail: `${input.holderCount} holders.`,
      severity: "low",
      points: 3,
    });
  }

  if (input.lpVenue === "uniswap-v4") {
    // A v4 position is an NFT, so GoPlus LP lock data never applies. Say what is
    // true instead of claiming the pool can be pulled.
    flags.push({
      key: "lp-uniswap-v4",
      label: "Uniswap v4 position",
      detail: `${LP_V4_STATUS_LABEL}. v4 liquidity sits in the PoolManager as an NFT, so LP lock data cannot be read on-chain.`,
      severity: "low",
      points: 0,
    });
  } else if (input.lpLockedPct !== null) {
    if (input.lpLockedPct <= 0) {
      add({
        key: "lp-unlocked",
        label: "Liquidity not locked",
        detail: "No LP position is locked. The pool can be pulled.",
        severity: "high",
        points: 15,
      });
    } else if (input.lpLockedPct < 50) {
      add({
        key: "lp-partly-locked",
        label: "Liquidity partly locked",
        detail: `${input.lpLockedPct.toFixed(0)}% of LP is locked.`,
        severity: "medium",
        points: 8,
      });
    }
  }

  if (input.honeypot === false) {
    flags.push({
      key: "not-honeypot",
      label: "Sell simulation passed",
      detail: "A simulated sell completed in the GoPlus simulation.",
      severity: "good",
      points: 0,
    });
  }

  if (input.ownerChangeBalance === false && input.hiddenOwner === false) {
    flags.push({
      key: "no-owner-drain",
      label: "No owner drain found",
      detail: "No balance-editing or hidden owner flag was raised.",
      severity: "good",
      points: 0,
    });
  }

  if (input.lpVenue !== "uniswap-v4" && input.lpLockedPct !== null && input.lpLockedPct >= 50) {
    flags.push({
      key: "lp-locked",
      label: "Liquidity locked",
      detail: `${input.lpLockedPct.toFixed(0)}% of the LP position is locked.`,
      severity: "good",
      points: 0,
    });
  }

  if (input.verifiedSource === true) {
    flags.push({
      key: "source-verified",
      label: "Source verified",
      detail: "BaseScan has the verified source for this contract.",
      severity: "good",
      points: 0,
    });
  }

  const capped = Math.max(0, Math.min(100, Math.round(score)));
  const level = levelForScore(capped);

  flags.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return {
    score: capped,
    level,
    verdict: verdictForLevel(level),
    flags,
  };
}

export function metricsToRiskInput(
  metrics: TokenMetrics,
  extra: Omit<
    RiskInput,
    | "honeypot"
    | "cannotBuy"
    | "cannotSellAll"
    | "buyTaxPct"
    | "sellTaxPct"
    | "holderCount"
    | "lpLockedPct"
    | "verifiedSource"
    | "proxy"
  >
): RiskInput {
  return {
    honeypot: metrics.honeypot,
    cannotBuy: metrics.canBuy === null ? null : !metrics.canBuy,
    cannotSellAll: metrics.canSellAll === null ? null : !metrics.canSellAll,
    buyTaxPct: metrics.buyTaxPct,
    sellTaxPct: metrics.sellTaxPct,
    holderCount: metrics.holderCount,
    lpLockedPct: metrics.lpLockedPct,
    lpVenue: metrics.lpVenue,
    verifiedSource: metrics.verifiedSource,
    proxy: metrics.proxy,
    ...extra,
  };
}
