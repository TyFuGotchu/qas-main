"use client";

import { useEffect, useState } from "react";
import { DUEL_ASSETS, DUEL_STAKES } from "@/lib/dropx/config";
import { formatDateTime } from "@/lib/dropx/format";
import type { DuelAsset, DuelCondition, DuelView } from "@/lib/dropx/types";
import {
  CopyButton,
  ErrorNote,
  Field,
  Label,
  Panel,
  StatusPill,
  dropxBtn,
  dropxBtnGold,
  dropxInput,
} from "./ui";

interface CreateDuelResponse {
  ok: boolean;
  duel?: DuelView;
  shareUrl?: string;
  error?: string;
}

function toLocalInput(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function DuelBuilder() {
  const [asset, setAsset] = useState<DuelAsset>("BTC");
  const [customAsset, setCustomAsset] = useState("");
  const [condition, setCondition] = useState<DuelCondition>("above");
  const [targetPrice, setTargetPrice] = useState("120000");
  const [expiresAt, setExpiresAt] = useState("");
  const [stake, setStake] = useState<number>(25);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreateDuelResponse | null>(null);

  useEffect(() => {
    setExpiresAt(toLocalInput(Date.now() + 60 * 60 * 1000));
  }, []);

  async function createDuel() {
    setSubmitting(true);
    setError(null);
    setCreated(null);
    try {
      const response = await fetch("/api/dropx/duels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset,
          customAsset: asset === "CUSTOM" ? customAsset : undefined,
          condition,
          targetPrice: Number(targetPrice),
          expiresAt: new Date(expiresAt).toISOString(),
          stakeUsdc: stake,
        }),
      });
      const data = (await response.json()) as CreateDuelResponse;
      if (!response.ok || !data.ok || !data.duel || !data.shareUrl) {
        setError(data.error ?? "The challenge could not be created.");
        return;
      }
      setCreated(data);
    } catch {
      setError("Check the expiration time and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const assetLabel = asset === "CUSTOM" ? customAsset || "Custom CA" : asset;
  const conditionLabel = condition === "above" ? "Above" : "Below";
  const shareText = `$${stake} USDC says ${assetLabel} closes ${conditionLabel} ${
    Number(targetPrice).toLocaleString("en-US") || "?"
  }. Accept and match on DropX — escrow locked, oracle settled.`;

  const xIntent = created?.shareUrl
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(
        created.shareUrl
      )}`
    : "#";

  return (
    <section id="duels" className="scroll-mt-28 space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Label className="text-[#93B4FF]">Module B</Label>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F5F7]">
            1-Click X Callout &amp; Price Challenge
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8A93A5]">
            Publish a public wager card. Your stake and your opponent&apos;s stake are escrowed
            until the oracle prints the expiry price.
          </p>
        </div>
        <StatusPill tone="gold">Escrow settled</StatusPill>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Panel className="space-y-4">
          <Field label="Asset">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {DUEL_ASSETS.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setAsset(entry.key)}
                  className={[
                    "h-10 rounded-lg border text-xs font-medium transition",
                    asset === entry.key
                      ? "border-[#2563EB] bg-[#2563EB]/15 text-[#F3F5F7]"
                      : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2] hover:border-white/25",
                  ].join(" ")}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </Field>

          {asset === "CUSTOM" ? (
            <Field label="Custom contract or symbol">
              <input
                value={customAsset}
                onChange={(event) => setCustomAsset(event.target.value)}
                className={dropxInput}
                placeholder="0x… or TICKER"
              />
            </Field>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Target condition">
              <div className="grid grid-cols-2 gap-2">
                {(["above", "below"] as DuelCondition[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCondition(key)}
                    className={[
                      "h-10 rounded-lg border text-xs font-medium capitalize transition",
                      condition === key
                        ? "border-[#C9A962]/60 bg-[#C9A962]/10 text-[#E8D5A3]"
                        : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2] hover:border-white/25",
                    ].join(" ")}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Target price">
              <input
                value={targetPrice}
                onChange={(event) => setTargetPrice(event.target.value)}
                inputMode="decimal"
                className={dropxInput}
                placeholder="120000"
              />
            </Field>
          </div>

          <Field label="Expiration" hint="5 minutes to 30 days out. The oracle settles at this timestamp.">
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className={dropxInput}
            />
          </Field>

          <Field label="Match stake (USDC)">
            <div className="grid grid-cols-4 gap-2">
              {DUEL_STAKES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStake(value)}
                  className={[
                    "h-10 rounded-lg border text-xs font-semibold transition",
                    stake === value
                      ? "border-[#2563EB] bg-[#2563EB]/15 text-[#F3F5F7]"
                      : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2] hover:border-white/25",
                  ].join(" ")}
                >
                  ${value}
                </button>
              ))}
            </div>
          </Field>

          {error ? <ErrorNote>{error}</ErrorNote> : null}

          <button
            type="button"
            onClick={() => void createDuel()}
            disabled={submitting || !expiresAt}
            className={`${dropxBtn} w-full`}
          >
            {submitting ? "Building card…" : "Build challenge card"}
          </button>
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Challenge duel card</Label>
            <StatusPill tone={created ? "green" : "neutral"}>{created ? "Published" : "Live preview"}</StatusPill>
          </div>

          <div className="dropx-duel-card rounded-xl border border-[#C9A962]/40 bg-gradient-to-br from-[#0B0F17] via-[#0A0D13] to-[#101826] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#93B4FF]">
                Quicksilver DropX
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A962]">
                ${stake} USDC
              </span>
            </div>
            <p className="mt-3 text-lg font-semibold text-[#F3F5F7]">
              {assetLabel} {conditionLabel.toLowerCase()}{" "}
              {Number(targetPrice).toLocaleString("en-US") || "—"}
            </p>
            <p className="mt-1 text-xs text-[#8A93A5]">
              Expires{" "}
              {expiresAt && Number.isFinite(new Date(expiresAt).getTime())
                ? formatDateTime(new Date(expiresAt).getTime())
                : "—"}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-white/[0.08] bg-[#07080C]/70 px-2 py-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Pot</p>
                <p className="font-mono text-sm text-[#E8D5A3]">${(stake * 2).toFixed(0)}</p>
              </div>
              <div className="rounded-lg border border-white/[0.08] bg-[#07080C]/70 px-2 py-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Escrow</p>
                <p className="font-mono text-sm text-[#F3F5F7]">Locked</p>
              </div>
              <div className="rounded-lg border border-white/[0.08] bg-[#07080C]/70 px-2 py-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8A93A5]">Settle</p>
                <p className="font-mono text-sm text-[#93B4FF]">Oracle</p>
              </div>
            </div>
          </div>

          {created?.shareUrl && created.duel ? (
            <div className="space-y-3 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/[0.08] p-4">
              <Label className="text-[#93B4FF]">Challenge link</Label>
              <code className="block truncate rounded-lg bg-[#07080C] px-3 py-2 font-mono text-[11px] text-[#C9C2D6]">
                {created.shareUrl}
              </code>
              <div className="flex flex-wrap gap-2">
                <CopyButton value={created.shareUrl} label="Copy challenge link" />
                <a href={xIntent} target="_blank" rel="noopener noreferrer" className={dropxBtnGold}>
                  Post Challenge to X
                </a>
              </div>
              <a
                href={`/dropx/duel/${created.duel.id}`}
                className="block text-xs text-[#93B4FF] underline decoration-white/20 underline-offset-4"
              >
                Open the opponent view
              </a>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-[#7C8697]">
              The opponent view shows the locked escrow, the accept countdown, and the exact oracle
              settlement rule before any stake moves.
            </p>
          )}
        </Panel>
      </div>
    </section>
  );
}
