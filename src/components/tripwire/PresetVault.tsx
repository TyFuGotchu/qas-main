"use client";

import { useState } from "react";
import { QUANT_VAULT_MIN_TOKENS, tierUnlocksQuantVault } from "@/lib/tripwire/config";
import { presetsBundle, presetTemplate, TRIPWIRE_PRESETS, type PresetTemplate } from "@/lib/tripwire/presets";
import { CHIP, LABEL, PANEL, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

function download(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function PresetCard({ preset }: { preset: PresetTemplate }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(presetTemplate(preset));
      setCopied(true);
      setTimeout(() => setCopied(false), 2_000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-[10px] border border-white/[0.08] bg-[#070A0F] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#F3F5F7]">
          {preset.instrument}
        </p>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
          {preset.name}
        </span>
      </div>

      <dl className="mt-3 space-y-1.5">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
            ATR
          </dt>
          <dd className="font-mono text-[10px] leading-relaxed text-[#C9C2D6]">
            {preset.atr.timeframe} · {preset.atr.period} · stop {preset.atr.stopMultiple}× · target{" "}
            {preset.atr.targetMultiple}×
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
            Session
          </dt>
          <dd className="font-mono text-[10px] leading-relaxed text-[#C9C2D6]">
            {preset.session.windowsUtc.join(" · ")} UTC
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B6472]">
            Risk
          </dt>
          <dd className="font-mono text-[10px] leading-relaxed text-[#C9C2D6]">
            {preset.risk.riskPerTradePct}% per trade · {preset.risk.maxOpenRiskPct}% open ·{" "}
            {preset.risk.dailyStopPct}% daily stop
          </dd>
        </div>
      </dl>

      <p className="mt-2 text-[11px] leading-relaxed text-[#9AA3B2]">{preset.note}</p>

      <div className="mt-3 flex gap-2">
        <button type="button" className={SECONDARY} onClick={() => void copy()}>
          {copied ? "Copied" : "Copy JSON"}
        </button>
        <button
          type="button"
          className={SECONDARY}
          onClick={() =>
            download(
              `tripwire-${preset.instrument.toLowerCase()}.json`,
              presetTemplate(preset)
            )
          }
        >
          Download
        </button>
      </div>
    </div>
  );
}

export function PresetVault({ wallet }: { wallet: TripwireWalletState }) {
  const unlocked = tierUnlocksQuantVault(wallet.tier.key);

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Holder-only vault</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Preset &amp; config vault
          </h2>
        </div>
        <span className={CHIP}>Tier 13 · 1,000,000 $TRIPWIRE</span>
      </div>

      <p className="mt-2 max-w-3xl text-[12px] leading-relaxed text-[#9AA3B2]">
        Starting configs for the six instruments the protocol runs: NAS100, US30, XAUUSD, XAGUSD,
        USDCAD, and US Oil — ATR scaling, session filters, and risk sizing. Locked to Quant Protocol
        holders. Copy or download a card, then verify every number against your own chart and broker
        specs before it touches a live account.
      </p>

      <p className="mt-2 max-w-3xl font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Hold-based access: keep {QUANT_VAULT_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE in the
        wallet and the vault stays open. No burn is required to unlock it.
      </p>

      {!unlocked ? (
        <div className="mt-4 rounded-[8px] border border-white/[0.06] bg-[#070A0F] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FBBF24]">
            Vault locked
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            Hold {QUANT_VAULT_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE (Tier 13, Quant
            Sentinel) to unlock the preset cards. Current rank: Tier {wallet.tier.rank} ·{" "}
            {wallet.tier.name}.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {TRIPWIRE_PRESETS.map((preset) => (
              <PresetCard key={preset.instrument} preset={preset} />
            ))}
          </div>

          <button
            type="button"
            className={`${SECONDARY} mt-3`}
            onClick={() => download("tripwire-presets.json", presetsBundle())}
          >
            Download all six
          </button>
        </>
      )}
    </section>
  );
}
