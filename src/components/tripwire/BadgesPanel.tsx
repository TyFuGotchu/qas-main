"use client";

import { TRIPWIRE_BADGES } from "@/lib/tripwire/config";
import type { BadgeKey } from "@/lib/tripwire/types";
import { LABEL, PANEL } from "./ui";
import type { TripwireWalletState } from "./types";

const BADGE_KEYS = Object.keys(TRIPWIRE_BADGES) as BadgeKey[];

export function BadgesPanel({ wallet }: { wallet: TripwireWalletState }) {
  const earned = new Map(
    (wallet.snapshot?.badges ?? []).map((badge) => [badge.key, badge.earnedAt] as const)
  );

  return (
    <section className={`${PANEL} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className={LABEL}>Earned badges</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Proof of behaviour
          </h2>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          {earned.size} / {BADGE_KEYS.length}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {BADGE_KEYS.map((key) => {
          const definition = TRIPWIRE_BADGES[key];
          const earnedAt = earned.get(key);
          const isEarned = Boolean(earnedAt);

          return (
            <div
              key={key}
              className={`rounded-[10px] border px-4 py-3 ${
                isEarned
                  ? "border-[#7FE7DC]/30 bg-[#7FE7DC]/[0.05]"
                  : "border-white/[0.06] bg-[#070A0F]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                    isEarned ? "text-[#7FE7DC]" : "text-[#5B6472]"
                  }`}
                >
                  {definition.name}
                </p>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isEarned ? "bg-[#34D399]" : "bg-[#3A4150]"
                  }`}
                  aria-hidden
                />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
                {definition.description}
              </p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#5B6472]">
                {isEarned
                  ? `Earned ${new Date(earnedAt as string).toLocaleDateString()}`
                  : definition.requirement}
              </p>
            </div>
          );
        })}
      </div>

      {!wallet.isConnected ? (
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
          Connect a wallet to load badges
        </p>
      ) : null}
    </section>
  );
}
