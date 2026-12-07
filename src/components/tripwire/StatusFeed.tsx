"use client";

import { useEffect, useState } from "react";
import type { StatusLayer, TripwireStatusResponse, WireState } from "@/lib/tripwire/types";
import { fetchJson } from "./api";
import { LABEL, PANEL } from "./ui";

const STATE_STYLES: Record<
  WireState,
  { label: string; dot: string; text: string; border: string; bg: string }
> = {
  armed: {
    label: "Armed",
    dot: "bg-[#34D399]",
    text: "text-[#34D399]",
    border: "border-[#34D399]/30",
    bg: "bg-[#34D399]/[0.06]",
  },
  caution: {
    label: "Caution",
    dot: "bg-[#FBBF24]",
    text: "text-[#FBBF24]",
    border: "border-[#FBBF24]/30",
    bg: "bg-[#FBBF24]/[0.06]",
  },
  tripped: {
    label: "Tripped",
    dot: "bg-[#F87171]",
    text: "text-[#F87171]",
    border: "border-[#F87171]/30",
    bg: "bg-[#F87171]/[0.06]",
  },
};

function LayerCard({ layer }: { layer: StatusLayer }) {
  const style = STATE_STYLES[layer.state];

  return (
    <div className={`rounded-[10px] border ${style.border} ${style.bg} p-4`}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A8494]">
          {layer.title}
        </p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-[4px] border ${style.border} px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${style.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
          {style.label}
        </span>
      </div>

      <p className={`mt-2 text-sm font-medium tracking-tight ${style.text}`}>{layer.headline}</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#9AA3B2]">{layer.detail}</p>

      {layer.lines.length > 0 ? (
        <ul className="mt-3 space-y-0.5">
          {layer.lines.map((line) => (
            <li key={line} className="font-mono text-[9px] leading-relaxed text-[#5B6472]">
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function StatusFeed() {
  const [status, setStatus] = useState<TripwireStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchJson<TripwireStatusResponse>("/api/tripwire/status");
        if (cancelled) return;
        setStatus(data);
        setError(null);
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Tripwire status is unavailable.");
      }
    }

    void load();
    const timer = setInterval(() => void load(), 60_000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className={LABEL}>Alert feed</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Tripwire status
          </h2>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          {status
            ? `Updated ${new Date(status.generatedAt).toLocaleTimeString()}`
            : "Checking both layers…"}
        </span>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {status ? (
          <>
            <LayerCard layer={status.onchain} />
            <LayerCard layer={status.regime} />
          </>
        ) : (
          <>
            <div className="h-40 animate-pulse rounded-[10px] border border-white/[0.06] bg-[#070A0F]" />
            <div className="h-40 animate-pulse rounded-[10px] border border-white/[0.06] bg-[#070A0F]" />
          </>
        )}
      </div>

      {error ? (
        <p className="mt-3 text-[11px] leading-relaxed text-[#FBBF24]">{error}</p>
      ) : null}

      <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Two layers, one wire: contract and liquidity health on Base, plus the execution session and
        volatility regime. Status is a filter, not a trade instruction.
      </p>
    </section>
  );
}
