"use client";

import { useMemo, useState } from "react";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";
import {
  QUANT_PROTOCOL_MIN_TOKENS,
  TRIPWIRE_BASESCAN_TOKEN_URL,
} from "@/lib/tripwire/config";
import { formatTokenAmount } from "./format";
import { CHIP, INPUT, LABEL, PANEL, PRIMARY, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TX_PATTERN = /^0x[a-fA-F0-9]{64}$/;

function buildClaimBody(input: {
  wallet: string;
  balance: string;
  proofUrl: string;
  tradeLockerEmail: string;
  txHash: string;
}): string {
  return [
    "Quicksilver Quant Protocol — $TRIPWIRE holder access request",
    "",
    `TradeLocker account email: ${input.tradeLockerEmail}`,
    `Base wallet: ${input.wallet}`,
    `Verified $TRIPWIRE balance: ${input.balance} $TRIPWIRE`,
    `BaseScan proof: ${input.proofUrl}`,
    `Buy transaction hash: ${input.txHash || "not provided"}`,
    `Requested at: ${new Date().toISOString()}`,
    "",
    "I understand access requires keeping at least 1,000,000 $TRIPWIRE in this wallet.",
    "Quant Protocol runs on TradeLocker Desktop, not TradeLocker Web.",
  ].join("\n");
}

function Detail({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div>
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">{label}</p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 block break-all font-mono text-[11px] text-[#7FE7DC] hover:underline"
        >
          {value}
        </a>
      ) : (
        <p className="mt-0.5 break-all font-mono text-[11px] text-[#E8EEF6]">{value}</p>
      )}
    </div>
  );
}

export function ClaimPanel({ wallet }: { wallet: TripwireWalletState }) {
  const [tradeLockerEmail, setTradeLockerEmail] = useState("");
  const [txHash, setTxHash] = useState("");
  const [copied, setCopied] = useState(false);

  const balance = Number(wallet.balanceFormatted);
  const thresholdMet = wallet.isConnected && Number.isFinite(balance) && balance >= QUANT_PROTOCOL_MIN_TOKENS;
  const emailValid = EMAIL_PATTERN.test(tradeLockerEmail.trim());
  const txValid = txHash.trim() === "" || TX_PATTERN.test(txHash.trim());

  const proofUrl = wallet.address
    ? `${TRIPWIRE_BASESCAN_TOKEN_URL}?a=${wallet.address}`
    : "";

  const claimBody = useMemo(
    () =>
      buildClaimBody({
        wallet: wallet.address ?? "not connected",
        balance: wallet.balanceFormatted,
        proofUrl: proofUrl || "not available",
        tradeLockerEmail: tradeLockerEmail.trim() || "not provided",
        txHash: txHash.trim(),
      }),
    [wallet.address, wallet.balanceFormatted, proofUrl, tradeLockerEmail, txHash]
  );

  const mailto = `${SUPPORT_MAILTO}?subject=${encodeURIComponent(
    "Quicksilver Quant Protocol access — $TRIPWIRE holder"
  )}&body=${encodeURIComponent(claimBody)}`;

  const canSubmit = thresholdMet && emailValid && txValid;

  const progress = Math.min(
    100,
    Math.max(0, (balance / QUANT_PROTOCOL_MIN_TOKENS) * 100)
  );

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(claimBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2_000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Flagship holder perk</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
            1,000,000 $TRIPWIRE = Quicksilver Quant Protocol
          </h2>
        </div>
        <span className={CHIP}>Normally $199/mo Whop · $149.99/mo TradeLocker Hub</span>
      </div>

      <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-[#C9C2D6]">
        Hold at least 1,000,000 $TRIPWIRE in a Base wallet and the Quicksilver Quant Protocol is
        free — it is the same bot listed in the TradeLocker Marketplace. Access is granted to the
        TradeLocker account email you submit, and support verifies the wallet before enabling it.
      </p>

      <div className="mt-4 rounded-[10px] border border-white/[0.08] bg-[#070A0F] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] text-[#E8EEF6]">
            {wallet.isConnected
              ? `${formatTokenAmount(wallet.balanceFormatted)} $TRIPWIRE`
              : "Connect a Base wallet"}
          </p>
          <p
            className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
              thresholdMet ? "text-[#34D399]" : "text-[#FBBF24]"
            }`}
          >
            {wallet.isConnected
              ? thresholdMet
                ? "Threshold met"
                : `${formatTokenAmount(
                    Math.max(0, QUANT_PROTOCOL_MIN_TOKENS - balance)
                  )} more needed`
              : "Threshold 1,000,000"}
          </p>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1A2130]">
          <div
            className={`h-full rounded-full ${thresholdMet ? "bg-[#34D399]" : "bg-[#7FE7DC]"}`}
            style={{ width: `${wallet.isConnected ? progress : 0}%` }}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-[10px] border border-white/[0.08] bg-[#070A0F] p-4">
          <p className={LABEL}>Claim details</p>
          <div className="mt-3 space-y-3">
            <Detail
              label="Base wallet (read-only)"
              value={wallet.address ?? "Not connected"}
            />
            <Detail
              label="Verified $TRIPWIRE balance"
              value={`${wallet.isConnected ? formatTokenAmount(wallet.balanceFormatted) : "0"} $TRIPWIRE`}
            />
            <Detail
              label="BaseScan proof"
              value={wallet.address ? proofUrl : "Connect a wallet to generate proof"}
              href={wallet.address ? proofUrl : undefined}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="tripwire-tradelocker-email"
              className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]"
            >
              TradeLocker email (required)
            </label>
            <input
              id="tripwire-tradelocker-email"
              type="email"
              value={tradeLockerEmail}
              onChange={(event) => setTradeLockerEmail(event.target.value)}
              placeholder="you@example.com"
              className={`${INPUT} mt-1`}
              autoComplete="email"
            />
          </div>

          <div>
            <label
              htmlFor="tripwire-buy-tx"
              className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]"
            >
              Buy transaction hash (optional)
            </label>
            <input
              id="tripwire-buy-tx"
              value={txHash}
              onChange={(event) => setTxHash(event.target.value)}
              placeholder="0x…"
              className={`${INPUT} mt-1`}
              spellCheck={false}
              autoComplete="off"
            />
            {!txValid ? (
              <p className="mt-1 text-[10px] text-[#F87171]">
                A transaction hash is 0x followed by 64 hex characters.
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {canSubmit ? (
              <a href={mailto} className={`${PRIMARY} w-full sm:flex-1`}>
                Submit Request to Support
              </a>
            ) : (
              <button type="button" className={`${PRIMARY} w-full sm:flex-1`} disabled>
                Submit Request to Support
              </button>
            )}
            <button type="button" className={SECONDARY} onClick={() => void copyDetails()}>
              {copied ? "Copied" : "Copy Claim Details"}
            </button>
          </div>

          {!thresholdMet ? (
            <p className="font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
              The submit button unlocks when the connected wallet holds 1,000,000 $TRIPWIRE and the
              TradeLocker email is filled in.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5 rounded-[8px] border border-[#FBBF24]/25 bg-[#FBBF24]/[0.06] px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#FBBF24]">
          Keep-active hold rule
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-[#C9C2D6]">
          Access stays active only while that wallet keeps at least 1,000,000 $TRIPWIRE. Selling or
          moving below the threshold returns the plan to $199/mo on Whop or $149.99/mo on
          TradeLocker Hub.
        </p>
      </div>

      <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Requests go to {SUPPORT_EMAIL}. Never send seed phrases or private keys — support only needs
        the wallet address, balance proof, and TradeLocker email.
      </p>
    </section>
  );
}
