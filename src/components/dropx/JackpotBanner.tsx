"use client";

import { useEffect, useState } from "react";
import { DROPX_GOLDEN_LINK_ODDS } from "@/lib/dropx/config";
import { formatCountdown, jackpotState } from "@/lib/dropx/jackpot";
import type { JackpotState } from "@/lib/dropx/types";
import { Label, StatusPill } from "./ui";

const POLL_MS = 30_000;

export function JackpotBanner() {
  const [, setSnapshot] = useState<JackpotState>(() => jackpotState());
  const [offset, setOffset] = useState(0);
  const [mode, setMode] = useState<"preview" | "contract">("preview");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/dropx/jackpot", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as {
          jackpot?: JackpotState;
          mode?: "preview" | "contract";
        };
        if (cancelled || !data.jackpot) return;
        setSnapshot(data.jackpot);
        setOffset(data.jackpot.updatedAt - Date.now());
        if (data.mode) setMode(data.mode);
      } catch {
        // Keep ticking on the last known pot.
      }
    }

    void load();
    const poll = setInterval(() => void load(), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, []);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const live = jackpotState(now + offset);
  const left = Math.max(0, live.cycleEndsAt - (now + offset));
  const cyclePct = Math.min(100, Math.max(0, live.cycleProgress * 100));

  return (
    <section className="dropx-jackpot relative overflow-hidden rounded-2xl border border-[#C9A962]/35 bg-[#0A0D13] p-5 sm:p-6">
      <div className="dropx-jackpot-glow" aria-hidden />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2">
              <span className="dropx-live-dot" aria-hidden />
              <Label className="text-[#E8D5A3]">Progressive Base Jackpot</Label>
            </span>
            <StatusPill tone={mode === "contract" ? "green" : "blue"}>
              {mode === "contract" ? "Contract live" : "Interactive preview"}
            </StatusPill>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <span
              className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-[#F3F5F7] sm:text-5xl"
              suppressHydrationWarning
            >
              {live.potUsd.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            <span className="pb-1 font-mono text-xs uppercase tracking-[0.2em] text-[#8A93A5]">
              USDC
            </span>
            <span
              className="pb-1 font-mono text-sm text-[#C9A962]"
              suppressHydrationWarning
            >
              ≈ {live.potEth.toFixed(4)} ETH
            </span>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#8A93A5]">
            Every drop and duel routes its 2% protocol fee into this pot. A Golden Link hit pays
            the whole pool to the next claimer.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:gap-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#07080C]/80 px-4 py-3">
            <Label>Last Action Standing</Label>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className="font-mono text-3xl tabular-nums text-[#F3F5F7]"
                suppressHydrationWarning
              >
                {formatCountdown(left)}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A93A5]">
                15:00 cycle
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C9A962] to-[#2563EB]"
                style={{ width: `${cyclePct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 px-4 py-3">
            <Label className="text-[#93B4FF]">Golden Link Odds</Label>
            <p className="mt-1 font-mono text-2xl text-[#F3F5F7]">
              1-in-{DROPX_GOLDEN_LINK_ODDS}
            </p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#93B4FF]/80">
              Instant trigger · Holder Pro 1-in-{DROPX_GOLDEN_LINK_ODDS / 2}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
