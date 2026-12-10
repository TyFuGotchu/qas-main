"use client";

import { useCallback, useEffect, useState } from "react";
import { formatAmount, formatDateTime } from "@/lib/dropx/format";
import type { DropView } from "@/lib/dropx/types";
import {
  Countdown,
  ErrorNote,
  Label,
  Panel,
  StatusPill,
  SuccessNote,
  dropxBtnGold,
  dropxInput,
} from "./ui";
import { useDropXWallet } from "./WalletProvider";

interface ClaimResult {
  ok: boolean;
  amount?: number;
  asset?: "USDC" | "ETH";
  claimIndex?: number;
  goldenLink?: boolean;
  drop?: DropView;
  error?: string;
}

const STATUS_COPY: Record<DropView["status"], { label: string; tone: "gold" | "green" | "red" | "neutral" }> = {
  open: { label: "Live", tone: "green" },
  expired: { label: "Expired", tone: "red" },
  depleted: { label: "Fully claimed", tone: "neutral" },
};

export function ClaimView({ id }: { id: string }) {
  const wallet = useDropXWallet();
  const [drop, setDrop] = useState<DropView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [secret, setSecret] = useState("");
  const [answer, setAnswer] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [result, setResult] = useState<ClaimResult | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`/api/dropx/drops/${id}`, { cache: "no-store" });
      const data = (await response.json()) as { ok: boolean; drop?: DropView; error?: string };
      if (!response.ok || !data.ok || !data.drop) {
        setLoadError(data.error ?? "This drop link is not valid.");
        return;
      }
      setDrop(data.drop);
    } catch {
      setLoadError("The drop could not be loaded. Reload the page.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
    if (typeof window !== "undefined" && window.location.hash.length > 1) {
      setSecret(decodeURIComponent(window.location.hash.slice(1)));
    }
  }, [load]);

  async function claim() {
    setClaiming(true);
    setClaimError(null);
    try {
      const response = await fetch(`/api/dropx/drops/${id}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, answer, wallet: wallet.address }),
      });
      const data = (await response.json()) as ClaimResult;
      if (!response.ok || !data.ok) {
        setClaimError(data.error ?? "The claim was rejected.");
        if (data.drop) setDrop(data.drop);
        return;
      }
      setResult(data);
      if (data.drop) setDrop(data.drop);
    } catch {
      setClaimError("Network error. Try the claim once more.");
    } finally {
      setClaiming(false);
    }
  }

  if (loading) {
    return (
      <Panel className="mx-auto max-w-xl">
        <p className="animate-pulse font-mono text-xs uppercase tracking-[0.2em] text-[#8A93A5]">
          Reading drop…
        </p>
      </Panel>
    );
  }

  if (loadError || !drop) {
    return (
      <Panel className="mx-auto max-w-xl space-y-3">
        <Label>DropX claim</Label>
        <h1 className="text-2xl font-semibold text-[#F3F5F7]">Link unavailable</h1>
        <ErrorNote>{loadError ?? "This drop link is not valid."}</ErrorNote>
        <a href="/dropx" className="text-sm text-[#93B4FF] underline underline-offset-4">
          Back to DropX
        </a>
      </Panel>
    );
  }

  const status = STATUS_COPY[drop.status];
  const closed = drop.status !== "open";
  const needsAnswer = drop.lock.kind === "question" && !secret;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="text-center">
        <Label className="text-[#C9A962]">Quicksilver DropX</Label>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F3F5F7]">
          {drop.mode === "all" ? "First click takes all" : `${drop.maxClaims}-way rain split`}
        </h1>
        <p className="mt-2 text-sm text-[#8A93A5]">
          {drop.mode === "all"
            ? "One claim empties this drop."
            : `${drop.holdersRemaining} of ${drop.maxClaims} slots still open.`}
        </p>
      </div>

      <Panel className="space-y-4">
        <div className="flex items-center justify-between">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A93A5]">
            id {drop.id}
          </span>
        </div>

        <div className="rounded-xl border border-[#C9A962]/25 bg-[#07080C] p-4 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A93A5]">
            Claim value
          </p>
          <p className="mt-1 font-mono text-4xl text-[#F3F5F7]">
            {formatAmount(drop.remaining, drop.asset)}{" "}
            <span className="text-sm uppercase tracking-[0.16em] text-[#C9A962]">{drop.asset}</span>
          </p>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-[#8A93A5]">
            <span>Self-destructs in</span>
            <Countdown target={drop.expiresAt} size="sm" />
          </div>
          <p className="mt-1 text-[11px] text-[#6C7484]">
            {formatDateTime(drop.expiresAt)} · unclaimed funds auto-refund to sender
          </p>
        </div>

        {drop.status === "expired" ? (
          <ErrorNote>
            This drop expired. The full remaining balance auto-refunds to the sender, and the
            escrow stays closed to claims.
          </ErrorNote>
        ) : null}

        {drop.status === "depleted" ? (
          <ErrorNote>Every slot in this drop is already claimed.</ErrorNote>
        ) : null}

        {!closed && drop.lock.kind === "question" ? (
          <div className="space-y-2">
            <Label>Locked drop</Label>
            <p className="text-sm text-[#C9C2D6]">{drop.lock.question}</p>
            {secret ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
                Secret detected in link
              </p>
            ) : (
              <input
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Your answer"
                className={dropxInput}
              />
            )}
          </div>
        ) : null}

        {claimError ? <ErrorNote>{claimError}</ErrorNote> : null}

        {result?.ok ? (
          <SuccessNote>
            Claimed {formatAmount(result.amount ?? 0, result.asset ?? drop.asset)}{" "}
            {result.asset ?? drop.asset}
            {result.claimIndex ? ` · slot ${result.claimIndex}` : ""}
            {result.goldenLink ? " · GOLDEN LINK! Jackpot hit." : ""}
          </SuccessNote>
        ) : null}

        <button
          type="button"
          onClick={() => void claim()}
          disabled={closed || claiming || (needsAnswer && answer.trim().length === 0)}
          className={`${dropxBtnGold} w-full`}
        >
          {claiming
            ? "Claiming…"
            : closed
              ? "Claim window closed"
              : drop.mode === "all"
                ? "Claim the whole drop"
                : "Claim my rain split"}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-[#6C7484]">
          {wallet.address
            ? "Your wallet is attached to this claim for the Golden Link draw."
            : "Claiming works without a wallet in preview mode. Connect one to attach the draw."}
        </p>

        <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#8A93A5]">
          <span>{drop.claimCount} claimed</span>
          <a href="/dropx" className="text-[#93B4FF] underline underline-offset-4">
            Create your own drop
          </a>
        </div>
      </Panel>
    </div>
  );
}
