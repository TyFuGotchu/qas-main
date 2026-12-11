"use client";

import { useEffect, useState } from "react";
import { CopyContractButton } from "@/components/marketing/CopyContractButton";
import {
  TRIPWIRE_BASESCAN_TOKEN_URL,
  TRIPWIRE_CHAIN_ID,
  TRIPWIRE_DEXSCREENER_URL,
  TRIPWIRE_TOKEN_ADDRESS,
  TRIPWIRE_TRADE_URL,
} from "@/lib/tripwire/config";
import type { MarketResponse, MarketSummary } from "@/lib/tripwire/types";
import { fetchJson } from "./api";
import { formatCompact, formatPct, formatUsd, formatUsdPrice } from "./format";
import { CHIP, PANEL, SECONDARY } from "./ui";
import { ConnectButton } from "./wallet/ConnectButton";

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-[8px] border border-white/[0.06] bg-[#0B0B14] px-3 py-2.5">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B6472]">{label}</p>
      <p className={`mt-1 truncate font-mono text-sm ${tone ?? "text-[#E8EEF6]"}`}>{value}</p>
    </div>
  );
}

export function TokenBar() {
  const [market, setMarket] = useState<MarketSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchJson<MarketResponse>("/api/tripwire/market");
        if (cancelled) return;
        setMarket(data.market);
        setError(data.market ? null : "No DEX pair data returned.");
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Market data unavailable.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(() => void load(), 60_000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const change = market?.priceChange24h ?? null;
  const changeTone =
    change === null ? "text-[#E8EEF6]" : change >= 0 ? "text-[#22C55E]" : "text-[#EF4444]";

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-[4px] border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A78BFA]">
              Tripwire Terminal
            </span>
            <span className={CHIP}>Base · chain {TRIPWIRE_CHAIN_ID}</span>
          </div>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#F3F5F7]">$TRIPWIRE</h2>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="break-all rounded-[6px] border border-white/[0.08] bg-[#0B0B14] px-2 py-1 font-mono text-[11px] text-[#C9C2D6]">
              {TRIPWIRE_TOKEN_ADDRESS}
            </code>
            <CopyContractButton value={TRIPWIRE_TOKEN_ADDRESS} />
            <a
              href={TRIPWIRE_TRADE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY}
            >
              Trade
            </a>
            <a
              href={TRIPWIRE_DEXSCREENER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY}
            >
              Chart
            </a>
            <a
              href={TRIPWIRE_BASESCAN_TOKEN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY}
            >
              BaseScan
            </a>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 lg:items-end">
          <ConnectButton />
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B6472]">
            Non-custodial · Base only
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Price"
          value={loading ? "…" : formatUsdPrice(market?.priceUsd)}
        />
        <Stat label="Liquidity" value={loading ? "…" : formatUsd(market?.liquidityUsd)} />
        <Stat label="24h volume" value={loading ? "…" : formatUsd(market?.volume24h)} />
        <Stat
          label="24h change"
          value={loading ? "…" : formatPct(change)}
          tone={changeTone}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          {market?.dexId ? `Pair: ${market.dexId}` : "DEX Screener"}
          {market?.fdv ? ` · FDV ${formatCompact(market.fdv)}` : ""}
        </p>
        {error ? (
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#FBBF24]">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
