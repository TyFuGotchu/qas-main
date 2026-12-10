"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDateTime, formatUsd } from "@/lib/dropx/format";
import type { DuelView as DuelViewModel } from "@/lib/dropx/types";
import {
  Countdown,
  ErrorNote,
  Label,
  Panel,
  StatusPill,
  SuccessNote,
  dropxBtn,
  dropxBtnGold,
} from "./ui";
import { useDropXWallet } from "./WalletProvider";

const STATUS_COPY: Record<
  DuelViewModel["status"],
  { label: string; tone: "gold" | "green" | "red" | "neutral" | "blue" }
> = {
  open: { label: "Open challenge", tone: "gold" },
  matched: { label: "Matched · escrow locked", tone: "green" },
  settled: { label: "Awaiting oracle settlement", tone: "blue" },
  expired: { label: "Accept window closed", tone: "red" },
};

export function DuelView({ id }: { id: string }) {
  const wallet = useDropXWallet();
  const [duel, setDuel] = useState<DuelViewModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`/api/dropx/duels/${id}`, { cache: "no-store" });
      const data = (await response.json()) as {
        ok: boolean;
        duel?: DuelViewModel;
        error?: string;
      };
      if (!response.ok || !data.ok || !data.duel) {
        setLoadError(data.error ?? "This challenge link is not valid.");
        return;
      }
      setDuel(data.duel);
    } catch {
      setLoadError("The challenge could not be loaded. Reload the page.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function accept() {
    setAccepting(true);
    setAcceptError(null);
    try {
      const response = await fetch(`/api/dropx/duels/${id}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: wallet.address }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        duel?: DuelViewModel;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setAcceptError(data.error ?? "The stake could not be matched.");
        if (data.duel) setDuel(data.duel);
        return;
      }
      setAccepted(true);
      if (data.duel) setDuel(data.duel);
    } catch {
      setAcceptError("Network error. Try matching again.");
    } finally {
      setAccepting(false);
    }
  }

  if (loading) {
    return (
      <Panel className="mx-auto max-w-xl">
        <p className="animate-pulse font-mono text-xs uppercase tracking-[0.2em] text-[#8A93A5]">
          Reading challenge…
        </p>
      </Panel>
    );
  }

  if (loadError || !duel) {
    return (
      <Panel className="mx-auto max-w-xl space-y-3">
        <Label>DropX duel</Label>
        <h1 className="text-2xl font-semibold text-[#F3F5F7]">Challenge unavailable</h1>
        <ErrorNote>{loadError ?? "This challenge link is not valid."}</ErrorNote>
        <a href="/dropx" className="text-sm text-[#93B4FF] underline underline-offset-4">
          Back to DropX
        </a>
      </Panel>
    );
  }

  const status = STATUS_COPY[duel.status];
  const conditionLabel = duel.condition === "above" ? "Above" : "Below";
  const canAccept = duel.status === "open";

  const shareText = `$${duel.stakeUsdc} USDC says ${duel.assetLabel} closes ${conditionLabel.toLowerCase()} ${duel.targetPrice.toLocaleString("en-US")}. Accept and match on DropX.`;
  const xIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(`https://quicksilveralgo.com/dropx/duel/${duel.id}`)}`;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="text-center">
        <Label className="text-[#93B4FF]">Quicksilver DropX · Challenge duel</Label>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F3F5F7]">
          {duel.assetLabel} {conditionLabel} {duel.targetPrice.toLocaleString("en-US")}
        </h1>
        <p className="mt-2 text-sm text-[#8A93A5]">
          {duel.stakeUsdc.toLocaleString("en-US", { style: "currency", currency: "USD" })} per side ·
          peer-to-peer matched escrow
        </p>
      </div>

      <Panel className="space-y-4">
        <div className="flex items-center justify-between">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A93A5]">
            id {duel.id}
          </span>
        </div>

        <div className="dropx-duel-card rounded-xl border border-[#C9A962]/40 bg-gradient-to-br from-[#0B0F17] via-[#0A0D13] to-[#101826] p-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Pot</p>
              <p className="font-mono text-lg text-[#E8D5A3]">{formatUsd(duel.potUsdc)}</p>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Stake</p>
              <p className="font-mono text-lg text-[#F3F5F7]">{formatUsd(duel.stakeUsdc)}</p>
            </div>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Condition</p>
              <p className="font-mono text-lg text-[#93B4FF]">{conditionLabel}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-2 text-sm">
          <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#07080C] px-3 py-2">
            <span className="text-[#8A93A5]">Challenger escrow</span>
            <span className="font-mono text-xs text-emerald-300">
              {formatUsd(duel.stakeUsdc)} locked
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#07080C] px-3 py-2">
            <span className="text-[#8A93A5]">Opponent escrow</span>
            <span className="font-mono text-xs text-[#F3F5F7]">
              {duel.status === "open" ? "Waiting for a match" : `${formatUsd(duel.stakeUsdc)} locked`}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#080A10] px-3 py-2">
            <span className="text-[#8A93A5]">
              {duel.status === "open" ? "Accept window" : "Settles at expiry"}
            </span>
            <Countdown
              target={duel.status === "open" ? duel.acceptDeadline : duel.expiresAt}
              size="sm"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/[0.06] p-3">
          <Label className="text-[#93B4FF]">Automated oracle settlement</Label>
          <p className="mt-1 text-xs leading-relaxed text-[#C9C2D6]">
            At {formatDateTime(duel.expiresAt)} the decentralized price feed prints the{" "}
            {duel.assetLabel} price. If it lands {duel.condition} the{" "}
            {duel.targetPrice.toLocaleString("en-US")} target, the matching side wins the full pot.
            An exact touch refunds both stakes. If nobody accepts before{" "}
            {formatDateTime(duel.acceptDeadline)}, the challenger&apos;s stake auto-refunds.
          </p>
        </div>

        {acceptError ? <ErrorNote>{acceptError}</ErrorNote> : null}
        {accepted || duel.status === "matched" ? (
          <SuccessNote>
            Escrow locked on both sides. The oracle decides at {formatDateTime(duel.expiresAt)}.
          </SuccessNote>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void accept()}
            disabled={!canAccept || accepting}
            className={`${dropxBtnGold} flex-1`}
          >
            {accepting
              ? "Matching stake…"
              : canAccept
                ? `Accept & match ${formatUsd(duel.stakeUsdc)}`
                : "Challenge closed"}
          </button>
          <a
            href={xIntent}
            target="_blank"
            rel="noopener noreferrer"
            className={dropxBtn}
          >
            Post to X
          </a>
        </div>

        <p className="text-[11px] leading-relaxed text-[#6C7484]">
          {wallet.address
            ? "Your wallet is attached as the matching side."
            : "Connect a wallet to attach an address to the matched stake."}
        </p>

        <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#8A93A5]">
          <span>Created {formatDateTime(duel.createdAt)}</span>
          <a href="/dropx" className="text-[#93B4FF] underline underline-offset-4">
            Build your own challenge
          </a>
        </div>
      </Panel>
    </div>
  );
}
