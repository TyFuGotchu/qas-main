"use client";

import { useEffect, useState } from "react";
import { ALERT_FEED_MIN_TOKENS, tierUnlocksAlertFeed } from "@/lib/tripwire/config";
import type { TripwireStatusResponse } from "@/lib/tripwire/types";
import { fetchJson } from "./api";
import { CHIP, LABEL, PANEL } from "./ui";
import type { TripwireWalletState } from "./types";

function mondayUtcStamp(): string {
  const now = new Date();
  const offset = (now.getUTCDay() + 6) % 7;
  const monday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset)
  );
  return monday.toISOString().slice(0, 10);
}

/** Weekly holder note stack. Built from the live status feed, not from a forecast. */
export function WeeklyDrop({ wallet }: { wallet: TripwireWalletState }) {
  const unlocked = tierUnlocksAlertFeed(wallet.tier.key);
  const [status, setStatus] = useState<TripwireStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [week, setWeek] = useState("");

  useEffect(() => {
    setWeek(mondayUtcStamp());
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;

    fetchJson<TripwireStatusResponse>("/api/tripwire/status")
      .then((data) => {
        if (cancelled) return;
        setStatus(data);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setStatus(null);
        setError(cause instanceof Error ? cause.message : "The drop could not be loaded.");
      });

    return () => {
      cancelled = true;
    };
  }, [unlocked]);

  const regime = status?.regime;
  const onchain = status?.onchain;

  const notes = [
    {
      title: "Session map",
      body:
        regime?.lines[1] ??
        "London 07:00–16:00 UTC, New York 12:00–21:00 UTC. Size to the window that is actually open.",
    },
    {
      title: "Volatility read",
      body: regime
        ? `${regime.headline}. ${regime.lines[2] ?? ""}`.trim()
        : "The regime read loads with the live feed. Trade the ATR you have, not the one you want.",
    },
    {
      title: "On-chain watch",
      body: onchain
        ? `${onchain.headline}. ${onchain.lines[0] ?? ""}`.trim()
        : "$TRIPWIRE contract and liquidity checks load with the live feed.",
    },
    {
      title: "ATR discipline",
      body:
        "Re-read ATR at the session open. Stops stay at 1.1–1.6× ATR, targets at 2.2–3.2×, and the per-trade risk cap does not move with conviction.",
    },
  ];

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Weekly drop</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Session &amp; volatility notes
          </h2>
        </div>
        <span className={CHIP}>Tier 1+ · {ALERT_FEED_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE</span>
      </div>

      {!unlocked ? (
        <div className="mt-4 rounded-[8px] border border-white/[0.06] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FBBF24]">
            Drop locked
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            Hold {ALERT_FEED_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE (Tier 1) to open the
            weekly session and volatility drop. Current rank: Tier {wallet.tier.rank} ·{" "}
            {wallet.tier.name}.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
            {week ? `Week of ${week} UTC` : "This week"} · refreshed from the live status feed
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {notes.map((note) => (
              <div
                key={note.title}
                className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A78BFA]">
                  {note.title}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">{note.body}</p>
              </div>
            ))}
          </div>

          {error ? (
            <p className="mt-3 text-[11px] leading-relaxed text-[#FBBF24]">{error}</p>
          ) : null}
        </>
      )}
    </section>
  );
}
