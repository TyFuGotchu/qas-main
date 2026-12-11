import { afterEach, describe, expect, it } from "vitest";
import {
  holderRankName,
  nextTier,
  rankVisible,
  tierForBalance,
  tokensToWei,
  tokensUntilNext,
} from "./tiers";

const previous = process.env.RANK_REQUIRES_HOLDING;

afterEach(() => {
  if (previous === undefined) delete process.env.RANK_REQUIRES_HOLDING;
  else process.env.RANK_REQUIRES_HOLDING = previous;
});

describe("tiers", () => {
  it("uses the current balance only", () => {
    expect(tierForBalance(tokensToWei(9999n)).id).toBe(0);
    expect(tierForBalance(tokensToWei(10_000n)).name).toBe("Tier 1");
    expect(tierForBalance(tokensToWei(50_000n)).freeValidationsPerDay).toBe(25);
    expect(tierForBalance(tokensToWei(250_000n)).bulkLimit).toBe(200);
    expect(tierForBalance(tokensToWei(1_000_000n)).customBadge).toBe(true);
    expect(tierForBalance(tokensToWei(9_000_000n)).id).toBe(4);
  });

  it("reports how many tokens the next tier needs", () => {
    const balance = tokensToWei(40_000n);
    expect(nextTier(tierForBalance(balance))?.minTokens).toBe(50_000n);
    expect(tokensUntilNext(balance)).toBe(tokensToWei(10_000n));
    expect(tokensUntilNext(tokensToWei(2_000_000n))).toBeNull();
  });

  it("hides Genesis and Early ranks after the balance drops below 10k", () => {
    process.env.RANK_REQUIRES_HOLDING = "true";
    expect(holderRankName(1)).toBe("Genesis");
    expect(holderRankName(100)).toBe("Genesis");
    expect(holderRankName(101)).toBe("Early");
    expect(holderRankName(1000)).toBe("Early");
    expect(holderRankName(1001)).toBeNull();
    expect(rankVisible(tokensToWei(10_000n), "Genesis")).toBe("Genesis");
    expect(rankVisible(tokensToWei(9999n), "Genesis")).toBeNull();
    process.env.RANK_REQUIRES_HOLDING = "false";
    expect(rankVisible(0n, "Early")).toBe("Early");
  });
});
