"use client";

import { useEffect, useState } from "react";
import { SIGNAL_DESK_MIN_TOKENS, tierUnlocksSignalDesk } from "@/lib/tripwire/config";
import type { ScanResult, SignalRow, SignalsResponse } from "@/lib/tripwire/types";
import { fetchJson } from "./api";
import { formatTokenAmount } from "./format";
import { CHIP, LABEL, PANEL } from "./ui";
import type { TripwireWalletState } from "./types";

function LockedNotice({ tierName }: { tierName: string }) {
  return (
    <div className="mt-4 rounded-[8px] border border-white/[0.06] bg-[#0B0B14] p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FBBF24]">Rank locked</p>
      <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
        Hold {SIGNAL_DESK_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE (Tier 6) to unlock. Current
        rank: {tierName}.
      </p>
    </div>
  );
}

function SignalRowItem({ signal }: { signal: SignalRow }) {
  const isBuy = signal.direction === "BUY";
  return (
    <li className="rounded-[6px] border border-white/[0.05] bg-[#0B0B14] px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E8EEF6]">
          {signal.asset}
        </span>
        <span
          className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
            isBuy
              ? "border-[#22C55E]/30 text-[#22C55E]"
              : "border-[#EF4444]/30 text-[#EF4444]"
          }`}
        >
          {signal.direction}
        </span>
      </div>
      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#5B6472]">
        Entry {signal.entryPrice} · Stop {signal.stopLoss} · Target {signal.takeProfit}
        {typeof signal.confluenceScore === "number" ? ` · ${signal.confluenceScore}` : ""}
      </p>
    </li>
  );
}

export function GatedPanels({
  wallet,
  scan,
}: {
  wallet: TripwireWalletState;
  scan: ScanResult | null;
}) {
  const unlocked = tierUnlocksSignalDesk(wallet.tier.key);
  const [signals, setSignals] = useState<SignalRow[] | null>(null);
  const [signalError, setSignalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!unlocked || !wallet.address) {
      setSignals(null);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchJson<SignalsResponse>(`/api/tripwire/signals?wallet=${wallet.address}`)
      .then((data) => {
        if (cancelled) return;
        setSignals(data.signals ?? []);
        setSignalError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setSignals(null);
        setSignalError(cause instanceof Error ? cause.message : "Signal desk unavailable.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [unlocked, wallet.address]);

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className={`${PANEL} p-5`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={LABEL}>Quicksilver Algo</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">Signal desk</h2>
          </div>
          <span className={CHIP}>Tier 6+</span>
        </div>

        {!unlocked ? (
          <LockedNotice tierName={`Tier ${wallet.tier.rank} · ${wallet.tier.name}`} />
        ) : loading ? (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B6472]">
            Loading signals…
          </p>
        ) : signalError ? (
          <p className="mt-4 text-[12px] leading-relaxed text-[#FBBF24]">{signalError}</p>
        ) : signals && signals.length > 0 ? (
          <ul className="mt-4 space-y-1.5">
            {signals.map((signal) => (
              <SignalRowItem key={signal.id} signal={signal} />
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-[12px] leading-relaxed text-[#9AA3B2]">
            The desk is live but no setups are active right now. Signals appear here as the engine
            triggers them.
          </p>
        )}
      </div>

      <div className={`${PANEL} p-5`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={LABEL}>Quicksilver Algo</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
              Full scanner report
            </h2>
          </div>
          <span className={CHIP}>Tier 6+</span>
        </div>

        {!unlocked ? (
          <LockedNotice tierName={`Tier ${wallet.tier.rank} · ${wallet.tier.name}`} />
        ) : scan ? (
          <div className="mt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A78BFA]">
              {scan.metrics.symbol ?? "Token"} · {scan.score}/100
            </p>
            <dl className="mt-2 space-y-1">
              {scan.flags.map((flag) => (
                <div
                  key={`report-${flag.key}`}
                  className="flex items-center justify-between gap-3 border-b border-white/[0.04] py-1 last:border-b-0"
                >
                  <dt className="font-mono text-[10px] text-[#9AA3B2]">{flag.label}</dt>
                  <dd className="font-mono text-[10px] text-[#C9C2D6]">
                    {flag.points > 0 ? `+${flag.points}` : "ok"}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
              Supply {formatTokenAmount(scan.metrics.totalSupply)} · GoPlus{" "}
              {scan.sources.goplus ? "on" : "off"} · BaseScan {scan.sources.basescan ? "on" : "off"}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-[12px] leading-relaxed text-[#9AA3B2]">
            Run a scan above and the full flag breakdown appears here.
          </p>
        )}
      </div>
    </section>
  );
}
