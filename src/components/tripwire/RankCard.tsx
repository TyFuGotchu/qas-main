"use client";

import { TRIPWIRE_BADGES, TRIPWIRE_X_HANDLE } from "@/lib/tripwire/config";
import { buildRankShareText, buildShareUrl } from "@/lib/tripwire/share";
import type { BadgeKey } from "@/lib/tripwire/types";
import { shortAddress } from "@/lib/tripwire/validation";
import { formatExactTokens } from "./format";
import { LABEL, PRIMARY } from "./ui";
import type { TripwireWalletState } from "./types";

/** Dark-mode rank card. Rank and badges only — no price, no return claims. */
export function RankCard({ wallet }: { wallet: TripwireWalletState }) {
  const tier = wallet.tier;
  const balance = Number(wallet.balanceFormatted);
  const balanceTokens = Number.isFinite(balance) ? Math.max(0, balance) : 0;

  const earnedKeys = (wallet.snapshot?.badges ?? []).map((badge) => badge.key);
  const earnedNames = earnedKeys.map(
    (key) => TRIPWIRE_BADGES[key as BadgeKey]?.name ?? key
  );
  const sectorWins = wallet.snapshot?.sectorWins ?? 0;
  const badgeNames = sectorWins > 0 ? [...earnedNames, "Sector Commander"] : earnedNames;

  const quantUnlocked = tier.quant.unlocked;

  function postRank() {
    const text = buildRankShareText({
      rank: tier.rank,
      tierName: tier.name,
      balance: `${formatExactTokens(balanceTokens)}`,
      badges: badgeNames,
    });
    window.open(buildShareUrl(text), "_blank", "noopener,noreferrer");
  }

  return (
    <section className="rounded-[16px] border border-white/[0.1] bg-[#14141F] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Verified holder rank card</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Ready to post
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-[4px] border border-white/[0.1] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#9AA3B2]">
          {TRIPWIRE_X_HANDLE}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-[12px] border border-[#A78BFA]/20 bg-[#0B0B14]">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#7A8494]">
            Tripwire Terminal
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#5B6472]">
            Base · $TRIPWIRE
          </span>
        </div>

        <div className="px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5B6472]">
                {tier.group}
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-[#F3F5F7]">
                {tier.rank > 0 ? `TIER ${String(tier.rank).padStart(2, "0")}` : "UNRANKED"}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A78BFA]">
                {tier.name}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
                Verified balance
              </p>
              <p className="mt-1 font-mono text-[13px] text-[#E8EEF6]">
                {wallet.isConnected ? `${formatExactTokens(balanceTokens)}` : "—"}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
                {quantUnlocked ? "Quant Protocol unlocked" : "Quant Protocol locked"}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
              Badges
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sectorWins > 0 ? (
                <span className="rounded-[4px] border border-[#F5C451]/30 bg-[#F5C451]/[0.08] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#F5C451]">
                  Sector Commander{sectorWins > 1 ? ` ×${sectorWins}` : ""}
                </span>
              ) : null}
              {earnedNames.length > 0
                ? earnedNames.map((name) => (
                  <span
                    key={name}
                    className="rounded-[4px] border border-[#A78BFA]/25 bg-[#A78BFA]/[0.06] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#A78BFA]"
                  >
                    {name}
                  </span>
                  ))
                : badgeNames.length === 0
                  ? (
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
                        No badges earned yet
                      </span>
                    )
                  : null}
            </div>
          </div>

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.1em] text-[#3F4653]">
            {wallet.address ? shortAddress(wallet.address) : "Connect a wallet to verify"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          className={`${PRIMARY} w-full sm:w-auto`}
          onClick={postRank}
          disabled={!wallet.isConnected}
        >
          Post Rank to X
        </button>
        <p className="font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
          Posts your rank and badges. No price, no return, no financial claim.
        </p>
      </div>

      {!wallet.isConnected ? (
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
          Connect a Base wallet to verify your rank
        </p>
      ) : null}
    </section>
  );
}
