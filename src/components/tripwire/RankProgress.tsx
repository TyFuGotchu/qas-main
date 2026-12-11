"use client";

import { QUANT_PROTOCOL_MIN_TOKENS, TRIPWIRE_TRADE_URL } from "@/lib/tripwire/config";
import { formatExactTokens, formatTokenAmount } from "./format";
import { CHIP, LABEL, PANEL, PRIMARY } from "./ui";
import type { TripwireWalletState } from "./types";

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** Live rank meter: current tier, exact balance, distance to the next rung and to Tier 13. */
export function RankProgress({ wallet }: { wallet: TripwireWalletState }) {
  const tier = wallet.tier;
  const parsed = Number(wallet.balanceFormatted);
  const balance = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;

  const spanLow = tier.minTokens;
  const spanHigh = tier.next ? tier.next.minTokens : Math.max(spanLow, balance);
  const ladderPct = tier.next
    ? clampPct(((balance - spanLow) / Math.max(1, spanHigh - spanLow)) * 100)
    : 100;
  const quantPct = clampPct((balance / QUANT_PROTOCOL_MIN_TOKENS) * 100);

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Progression ladder</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
            {tier.rank > 0 ? `Tier ${tier.rank} of 15 · ${tier.name}` : "Unranked · Public Recon"}
          </h2>
        </div>
        <span className={CHIP}>{tier.group}</span>
      </div>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[12px] text-[#E8EEF6]">
              {wallet.isConnected ? `${formatExactTokens(wallet.balanceFormatted)} $TRIPWIRE` : "Wallet not connected"}
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
              {tier.rank > 0 ? `Tier ${tier.rank} / 15` : "Ladder starts at 50,000"}
            </p>
          </div>

          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
            <div
              className="h-full rounded-full bg-[#A78BFA] transition-all"
              style={{ width: `${wallet.isConnected ? ladderPct : 0}%` }}
            />
          </div>
          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#9AA3B2]">
            {tier.next
              ? `${formatTokenAmount(tier.next.tokensNeeded)} $TRIPWIRE to Tier ${tier.next.rank} · ${tier.next.name}`
              : "Top of the ladder — Obsidian Sovereign"}
          </p>

          <div className="mt-3 rounded-[6px] border border-white/[0.05] bg-[#0B0B14] px-3 py-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#7A8494]">
                Quant Protocol · Tier 13
              </p>
              <p
                className={`font-mono text-[9px] uppercase tracking-[0.12em] ${
                  tier.quant.unlocked ? "text-[#22C55E]" : "text-[#FBBF24]"
                }`}
              >
                {tier.quant.unlocked
                  ? "Unlocked"
                  : `${formatTokenAmount(tier.quant.tokensAway)} to 1,000,000`}
              </p>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
              <div
                className={`h-full rounded-full ${tier.quant.unlocked ? "bg-[#22C55E]" : "bg-[#A78BFA]"}`}
                style={{ width: `${wallet.isConnected ? quantPct : 0}%` }}
              />
            </div>
          </div>
        </div>

        <a
          href={TRIPWIRE_TRADE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${PRIMARY} w-full sm:w-auto`}
        >
          Buy $TRIPWIRE on Base
        </a>
      </div>

      <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Rank reads the $TRIPWIRE balance in the connected wallet. Holding only — no burn and no
        purchase is required to claim Quant Protocol access.
      </p>
    </section>
  );
}
