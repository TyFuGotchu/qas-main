"use client";

import { useEffect, useState } from "react";

const LAUNCH_LABEL = "Sat Dec 12, 2026 · 4:00 PM ET";
const BUY_URL = "https://mint.club/token/base/VLD8";

function parts(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

/** Countdown to the public $VLD8 launch. After that instant, a buy link. No price. */
export function Vld8Launch({ launchAt }: { launchAt: string }) {
  const target = Date.parse(launchAt);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const live = now != null && Number.isFinite(target) && now >= target;

  return (
    <div className="min-h-[44px]">
      {live ? (
        <p className="flex flex-wrap items-center gap-3 text-[14px]">
          <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide text-[#22C55E]">
            Live
          </span>
          <a className="text-[var(--qs-accent-2)] hover:underline" href={BUY_URL}>
            Buy on Mint Club
          </a>
        </p>
      ) : (
        <p className="font-mono text-[13px] tabular-nums text-white">
          {now == null || !Number.isFinite(target) ? LAUNCH_LABEL : parts(target - now)}
          <span className="mt-1 block text-[11px] font-sans text-[var(--qs-muted)]">{LAUNCH_LABEL}</span>
        </p>
      )}
    </div>
  );
}
