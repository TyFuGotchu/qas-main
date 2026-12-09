"use client";

import { useState, type FormEvent } from "react";
import {
  LP_V4_STATUS_LABEL,
  TRIPWIRE_BASESCAN_HOLDERS_URL,
  TRIPWIRE_BASESCAN_TOKEN_URL,
  TRIPWIRE_DEXSCREENER_POOL_URL,
} from "@/lib/tripwire/config";
import type { RiskFlag, ScanResponse, ScanResult } from "@/lib/tripwire/types";
import { shortAddress } from "@/lib/tripwire/validation";
import { fetchJson } from "./api";
import { formatPercentValue, formatTokenAmount } from "./format";
import { CHIP, INPUT, LABEL, LEVEL_COLORS, PANEL, PRIMARY, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

const FLAG_COLORS: Record<RiskFlag["severity"], string> = {
  critical: "#F87171",
  high: "#FB923C",
  medium: "#FBBF24",
  low: "#93C5FD",
  good: "#34D399",
};

function ScoreDial({ score, level }: { score: number; level: ScanResult["level"] }) {
  const color = LEVEL_COLORS[level] ?? "#7FE7DC";
  const circumference = 2 * Math.PI * 46;
  const dash = (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full" role="img" aria-label={`Risk score ${score}`}>
        <circle cx="60" cy="60" r="46" fill="none" stroke="#1A2130" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-semibold" style={{ color }}>
          {score}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B6472]">
          risk score
        </span>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-[8px] border border-white/[0.06] bg-[#070A0F] px-3 py-2">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B6472]">{label}</p>
      <p className={`mt-1 truncate font-mono text-[11px] ${tone ?? "text-[#E8EEF6]"}`} title={value}>
        {value}
      </p>
    </div>
  );
}

function ScanReport({ scan }: { scan: ScanResult }) {
  const levelColor = LEVEL_COLORS[scan.level] ?? "#7FE7DC";
  const metrics = scan.metrics;

  const lpIsV4 = metrics.lpVenue === "uniswap-v4";
  const lpChipLabel = lpIsV4
    ? "Uniswap v4"
    : metrics.lpVenue === "standard"
      ? "v2 / v3 LP"
      : "LP unverified";
  const lpStatusText = lpIsV4
    ? LP_V4_STATUS_LABEL
    : metrics.lpLockedPct === null
      ? "ERC-20 LP lock data is not available for this contract. Verify the position on the links below."
      : metrics.lpLockedPct <= 0
        ? "No ERC-20 LP position is locked. The pool can be pulled."
        : `${formatPercentValue(metrics.lpLockedPct)} of the LP position is locked.`;

  const ownerLabel = metrics.ownerAddress
    ? metrics.ownerAddress === "0x0000000000000000000000000000000000000000"
      ? "Renounced"
      : shortAddress(metrics.ownerAddress, 6)
    : "—";

  return (
    <div className="mt-6 border-t border-white/[0.08] pt-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <ScoreDial score={scan.score} level={scan.level} />

        <div className="min-w-0 flex-1">
          <p className={LABEL}>Verdict</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: levelColor }}>
            {scan.level} risk
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#C9C2D6]">{scan.verdict}</p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className={CHIP}>{metrics.symbol ?? "No symbol"}</span>
            <span className={CHIP}>{metrics.isContract ? "Contract" : "No code"}</span>
            <span className={CHIP}>GoPlus {scan.sources.goplus ? "on" : "off"}</span>
            <span className={CHIP}>BaseScan {scan.sources.basescan ? "on" : "off"}</span>
            <span className={CHIP}>RPC {scan.sources.rpc ? "on" : "off"}</span>
          </div>
        </div>

        <a
          href={scan.shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={PRIMARY}
        >
          Share to X
        </a>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Metric label="Contract" value={shortAddress(scan.address, 6)} />
        <Metric
          label="Holders"
          value={metrics.holderCount === null ? "—" : String(metrics.holderCount)}
        />
        <Metric label="Owner" value={ownerLabel} />
        <Metric
          label="Deployer"
          value={metrics.creatorAddress ? shortAddress(metrics.creatorAddress, 6) : "—"}
        />
        <Metric
          label="Supply"
          value={metrics.totalSupply ? formatTokenAmount(metrics.totalSupply) : "—"}
        />
        <Metric
          label="Source"
          value={
            metrics.verifiedSource === null
              ? "Unknown"
              : metrics.verifiedSource
                ? metrics.contractName ?? "Verified"
                : "Unverified"
          }
          tone={metrics.verifiedSource === false ? "text-[#FBBF24]" : undefined}
        />
      </div>

      <div className="mt-5 rounded-[8px] border border-white/[0.06] bg-[#070A0F] px-3 py-3">
        <p className={LABEL}>Tax &amp; fees</p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9C2D6]">
            Token Transfer Tax (Buy / Sell)
          </p>
          <p className="font-mono text-[12px] tabular-nums text-[#E8EEF6]">
            {formatPercentValue(metrics.buyTaxPct)} / {formatPercentValue(metrics.sellTaxPct)}
          </p>
        </div>
        <p
          className="mt-2 flex items-start gap-1.5 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-[#7A8494]"
          title="ERC-20 transfer taxes are charged by the token contract on every transfer and are separate from the Uniswap v4 pool swap fee, which the pool tier sets. A 0% transfer tax does not mean zero trading cost."
        >
          <span
            aria-hidden
            className="mt-[1px] flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-[#5B6472] text-[8px] leading-none text-[#7A8494]"
          >
            i
          </span>
          <span>DEX Pool Swap Fee: Check live pool tier (Clanker v5 default: 1.0%)</span>
        </p>
      </div>

      <div className="mt-3 rounded-[8px] border border-white/[0.06] bg-[#070A0F] px-3 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className={LABEL}>Liquidity &amp; pool</p>
          <span
            className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
              lpIsV4
                ? "border-[#FBBF24]/30 bg-[#FBBF24]/[0.08] text-[#FBBF24]"
                : "border-white/[0.1] text-[#9AA3B2]"
            }`}
          >
            {lpChipLabel}
          </span>
        </div>
        <p
          className={`mt-2 text-[12px] leading-relaxed ${
            lpIsV4 ? "text-[#FBBF24]" : "text-[#C9C2D6]"
          }`}
        >
          {lpStatusText}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a
            href={TRIPWIRE_BASESCAN_HOLDERS_URL(scan.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7FE7DC] hover:underline"
          >
            BaseScan Token &amp; Holders ↗
          </a>
          <a
            href={TRIPWIRE_DEXSCREENER_POOL_URL(scan.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7FE7DC] hover:underline"
          >
            DEX Screener Live Pool ↗
          </a>
        </div>
      </div>

      <div className="mt-5">
        <p className={LABEL}>Flags</p>
        <ul className="mt-2 space-y-1.5">
          {scan.flags.map((flag) => (
            <li
              key={flag.key}
              className="flex items-start gap-2 rounded-[6px] border border-white/[0.05] bg-[#070A0F] px-3 py-2"
            >
              <span
                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: FLAG_COLORS[flag.severity] }}
                aria-hidden
              />
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E8EEF6]">
                  {flag.label}
                  {flag.points > 0 ? (
                    <span className="ml-2 text-[#7A8494]">+{flag.points}</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#9AA3B2]">{flag.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {scan.warnings.length > 0 ? (
        <div className="mt-4 rounded-[6px] border border-[#FBBF24]/25 bg-[#FBBF24]/[0.06] px-3 py-2">
          {scan.warnings.map((warning) => (
            <p key={warning} className="font-mono text-[10px] leading-relaxed text-[#FBBF24]">
              {warning}
            </p>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <a
          href={`${TRIPWIRE_BASESCAN_TOKEN_URL.replace(/\/token\/.*$/, "")}/token/${scan.address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7FE7DC] hover:underline"
        >
          Open contract on BaseScan
        </a>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          Scanned {new Date(scan.scannedAt).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}

export function Scanner({
  wallet,
  scan,
  onScan,
}: {
  wallet: TripwireWalletState;
  scan: ScanResult | null;
  onScan: (scan: ScanResult | null) => void;
}) {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);

    try {
      const data = await fetchJson<ScanResponse>("/api/tripwire/scan", {
        method: "POST",
        body: JSON.stringify({ address: address.trim(), wallet: wallet.address }),
      });
      if (!data.scan) throw new Error("The scan did not return a result.");
      onScan(data.scan);
    } catch (cause) {
      onScan(null);
      setError(cause instanceof Error ? cause.message : "The scan failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Token scanner</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Check any Base contract
          </h2>
        </div>
        {scan ? (
          <button type="button" className={SECONDARY} onClick={() => onScan(null)}>
            Clear
          </button>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="0x… Base contract address"
          className={INPUT}
          spellCheck={false}
          autoComplete="off"
          aria-label="Base contract address"
        />
        <button type="submit" className={PRIMARY} disabled={loading || address.trim().length === 0}>
          {loading ? "Scanning…" : "Run Tripwire scan"}
        </button>
      </form>

      <p className="mt-2 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Honeypot simulation, taxes, LP lock, owner powers, and source verification. The score is a
        gate, not a forecast.
      </p>

      {error ? <p className="mt-3 text-sm text-[#F87171]">{error}</p> : null}

      {scan ? <ScanReport scan={scan} /> : null}
    </section>
  );
}
