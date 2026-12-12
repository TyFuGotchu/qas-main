"use client";

import { QUANT_PROTOCOL_MIN_TOKENS } from "@/lib/tripwire/config";
import { formatTokenAmount } from "./format";
import { LABEL, PANEL } from "./ui";
import type { TripwireWalletState } from "./types";

/** Holder milestone for the scanner vault. Not a product checkout. */
export function ClaimPanel({ wallet }: { wallet: TripwireWalletState }) {
  const balance = Number(wallet.balanceFormatted);
  const thresholdMet = wallet.isConnected && Number.isFinite(balance) && balance >= QUANT_PROTOCOL_MIN_TOKENS;
  const progress = Math.min(100, Math.max(0, (balance / QUANT_PROTOCOL_MIN_TOKENS) * 100));

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <p className={LABEL}>Holder milestone</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
        1,000,000 $TRIPWIRE opens the preset vault
      </h2>
      <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-[#C9C2D6]">
        The vault is a holder view inside the scanner. It is not a payout, and Quicksilver does not quote a return.
      </p>
      <div className="mt-4 rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] text-[#E8EEF6]">
            {wallet.isConnected ? `${formatTokenAmount(wallet.balanceFormatted)} $TRIPWIRE` : "Connect a Base wallet"}
          </p>
          <p className={`font-mono text-[9px] uppercase tracking-[0.14em] ${thresholdMet ? "text-[#22C55E]" : "text-[#FBBF24]"}`}>
            {wallet.isConnected ? (thresholdMet ? "Vault threshold met" : "Below 1,000,000") : "Threshold 1,000,000"}
          </p>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
          <div
            className={`h-full rounded-full ${thresholdMet ? "bg-[#22C55E]" : "bg-[#A78BFA]"}`}
            style={{ width: `${wallet.isConnected ? progress : 0}%` }}
          />
        </div>
      </div>
      <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        The site reads the connected wallet. Never send a seed phrase or a private key.
      </p>
    </section>
  );
}
