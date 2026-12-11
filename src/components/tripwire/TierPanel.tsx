"use client";

import { useEffect, useState } from "react";
import { PLEDGE_DURATIONS, TIER_LADDER } from "@/lib/tripwire/config";
import type { PledgeResponse, PledgeView } from "@/lib/tripwire/types";
import { fetchJson } from "./api";
import { formatExactTokens, formatTokenAmount } from "./format";
import { LABEL, PANEL, PRIMARY, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "border-[#A78BFA]/30 text-[#A78BFA]",
  COMPLETED: "border-[#22C55E]/30 text-[#22C55E]",
  BROKEN: "border-[#EF4444]/30 text-[#EF4444]",
};

function PledgeRow({ pledge }: { pledge: PledgeView }) {
  const tone = STATUS_STYLES[pledge.status] ?? "border-white/[0.1] text-[#9AA3B2]";

  return (
    <li className="flex items-center justify-between gap-3 rounded-[6px] border border-white/[0.05] bg-[#0B0B14] px-3 py-2">
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E8EEF6]">
          {pledge.durationDays}-day no-sell
        </p>
        <p className="mt-0.5 font-mono text-[9px] text-[#5B6472]">
          {new Date(pledge.startedAt).toLocaleDateString()} → {new Date(pledge.endsAt).toLocaleDateString()}
        </p>
      </div>
      <span className={`shrink-0 rounded-[4px] border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${tone}`}>
        {pledge.status}
      </span>
    </li>
  );
}

export function TierPanel({ wallet }: { wallet: TripwireWalletState }) {
  const [pending, setPending] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const pledges = wallet.snapshot?.pledges ?? [];
  const active = pledges.find((pledge) => pledge.status === "ACTIVE") ?? null;
  const tier = wallet.tier;
  const balance = Number(wallet.balanceFormatted);
  const balanceTokens = Number.isFinite(balance) ? Math.max(0, balance) : 0;

  const spanLow = tier.minTokens;
  const spanHigh = tier.next ? tier.next.minTokens : Math.max(spanLow, balanceTokens);
  const ladderProgress = tier.next
    ? Math.min(100, Math.max(0, ((balanceTokens - spanLow) / Math.max(1, spanHigh - spanLow)) * 100))
    : 100;

  const startedMs = active ? new Date(active.startedAt).getTime() : 0;
  const endsMs = active ? new Date(active.endsAt).getTime() : 0;
  const progress = active
    ? Math.min(100, Math.max(0, ((now - startedMs) / Math.max(1, endsMs - startedMs)) * 100))
    : 0;
  const daysLeft = active ? Math.max(0, Math.ceil((endsMs - now) / (24 * 60 * 60 * 1000))) : 0;

  async function startPledge(days: number) {
    if (!wallet.address || pending !== null) return;
    setPending(days);
    setError(null);
    setNote(null);

    try {
      const data = await fetchJson<PledgeResponse>("/api/tripwire/pledge", {
        method: "POST",
        body: JSON.stringify({ wallet: wallet.address, durationDays: days }),
      });
      setNote(data.message ?? "Pledge started.");
      await wallet.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start the pledge.");
    } finally {
      setPending(null);
    }
  }

  async function verifyPledge() {
    if (!wallet.address || checking) return;
    setChecking(true);
    setError(null);
    setNote(null);

    try {
      const data = await fetchJson<PledgeResponse>("/api/tripwire/pledge/check", {
        method: "POST",
        body: JSON.stringify({ wallet: wallet.address }),
      });
      setNote(data.message ?? "Pledge checked.");
      await wallet.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not verify the pledge.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <section className={`${PANEL} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Holder rank</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            {tier.rank > 0 ? `Tier ${tier.rank} · ${tier.name}` : "Unranked · Public Recon"}
          </h2>
        </div>
        <span className="rounded-[4px] border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#A78BFA]">
          {tier.rank > 0 ? `Tier ${tier.rank} / 15` : "Tier 0 / 15"}
        </span>
      </div>

      <p className="mt-3 font-mono text-[11px] text-[#C9C2D6]">
        {formatExactTokens(wallet.balanceFormatted)} $TRIPWIRE
      </p>

      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
          <div
            className="h-full rounded-full bg-[#A78BFA] transition-all"
            style={{ width: `${ladderProgress}%` }}
          />
        </div>
        <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          {tier.next
            ? `${formatTokenAmount(tier.next.tokensNeeded)} more to Tier ${tier.next.rank} · ${tier.next.name}`
            : "Top of the ladder — Obsidian Sovereign"}
        </p>
      </div>

      <ul className="mt-4 space-y-1">
        {TIER_LADDER.map((entry, index) => {
          const isCurrent = entry.key === tier.key;
          const unlocked = tier.rank >= entry.rank;
          const startsGroup = index === 0 || TIER_LADDER[index - 1].group !== entry.group;

          return (
            <li key={entry.key}>
              {startsGroup ? (
                <p className="mb-1 mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B6472]">
                  {entry.group}
                </p>
              ) : null}
              <div
                className={`flex items-center justify-between gap-3 rounded-[6px] border px-3 py-1.5 ${
                  isCurrent
                    ? "border-[#A78BFA]/30 bg-[#A78BFA]/[0.06]"
                    : "border-white/[0.05] bg-[#0B0B14]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`w-6 shrink-0 font-mono text-[9px] tabular-nums ${
                      isCurrent ? "text-[#A78BFA]" : "text-[#5B6472]"
                    }`}
                  >
                    {String(entry.rank).padStart(2, "0")}
                  </span>
                  <span
                    className={`truncate font-mono text-[10px] uppercase tracking-[0.12em] ${
                      isCurrent ? "text-[#A78BFA]" : unlocked ? "text-[#9AA3B2]" : "text-[#5B6472]"
                    }`}
                  >
                    {entry.name}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[9px] text-[#5B6472]">
                  {formatTokenAmount(entry.minTokens)}+
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 border-t border-white/[0.08] pt-4">
        <p className={LABEL}>No-sell pledge</p>
        <p className="mt-1 text-[12px] leading-relaxed text-[#9AA3B2]">
          Lock in a term. Any outbound $TRIPWIRE transfer after the start breaks it. Burns do not.
        </p>

        {active ? (
          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
              <div className="h-full rounded-full bg-[#A78BFA]" style={{ width: `${progress}%` }} />
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A78BFA]">
                {active.durationDays}-day pledge
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
                {daysLeft} day{daysLeft === 1 ? "" : "s"} left
              </span>
            </div>
            <button
              type="button"
              className={`${SECONDARY} mt-3 w-full`}
              onClick={() => void verifyPledge()}
              disabled={checking}
            >
              {checking ? "Checking transfers…" : "Verify pledge"}
            </button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PLEDGE_DURATIONS.map((days) => (
              <button
                key={days}
                type="button"
                className={PRIMARY}
                onClick={() => void startPledge(days)}
                disabled={!wallet.isConnected || pending !== null}
              >
                {pending === days ? "…" : `${days} days`}
              </button>
            ))}
          </div>
        )}

        {!wallet.isConnected ? (
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
            Connect a Base wallet to pledge
          </p>
        ) : null}

        {note ? <p className="mt-2 text-[11px] leading-relaxed text-[#A78BFA]">{note}</p> : null}
        {error ? <p className="mt-2 text-[11px] leading-relaxed text-[#EF4444]">{error}</p> : null}
        {wallet.snapshotError ? (
          <p className="mt-2 text-[10px] leading-relaxed text-[#FBBF24]">{wallet.snapshotError}</p>
        ) : null}
      </div>

      {pledges.length > 0 ? (
        <div className="mt-4">
          <p className={LABEL}>Pledge history</p>
          <ul className="mt-2 space-y-1.5">
            {pledges.slice(0, 5).map((pledge) => (
              <PledgeRow key={pledge.id} pledge={pledge} />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
