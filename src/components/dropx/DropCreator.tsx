"use client";

import { useEffect, useMemo, useState } from "react";
import { DROP_TIMERS, DROPX_PUBLIC_URL } from "@/lib/dropx/config";
import { formatAmount } from "@/lib/dropx/format";
import type { DropAsset, DropMode, DropTimerKey, DropView } from "@/lib/dropx/types";
import {
  CopyButton,
  Countdown,
  ErrorNote,
  Field,
  Label,
  Panel,
  StatusPill,
  dropxBtn,
  dropxBtnGhost,
  dropxBtnGold,
  dropxInput,
  dropxLabel,
} from "./ui";

interface CreateDropResponse {
  ok: boolean;
  mode?: "preview" | "contract";
  drop?: DropView;
  secret?: string;
  claimUrl?: string;
  error?: string;
}

const MODES: ReadonlyArray<{ key: DropMode; label: string; hint: string }> = [
  { key: "all", label: "First Click Takes All", hint: "One winner, full amount." },
  {
    key: "rain",
    label: "Multi-Claim Rain Split",
    hint: "2–50 winners split the pot evenly.",
  },
];

export function DropCreator() {
  const [asset, setAsset] = useState<DropAsset>("USDC");
  const [amount, setAmount] = useState("250");
  const [mode, setMode] = useState<DropMode>("all");
  const [maxClaims, setMaxClaims] = useState(10);
  const [timer, setTimer] = useState<DropTimerKey>("1h");
  const [lockEnabled, setLockEnabled] = useState(false);
  const [question, setQuestion] = useState("What is the ticker of this drop?");
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreateDropResponse | null>(null);
  const [previewBase, setPreviewBase] = useState<number | null>(null);

  useEffect(() => {
    setPreviewBase(Date.now());
  }, []);

  const timerMs = useMemo(
    () => DROP_TIMERS.find((entry) => entry.key === timer)?.ms ?? 60 * 60 * 1000,
    [timer]
  );

  const previewExpiresAt = (previewBase ?? 0) + timerMs;
  const amountNumber = Number(amount);
  const amountLabel = formatAmount(Number.isFinite(amountNumber) ? amountNumber : 0, asset);
  const perWinner =
    mode === "rain" && maxClaims > 0 && Number.isFinite(amountNumber)
      ? formatAmount(amountNumber / maxClaims, asset)
      : amountLabel;

  async function createDrop() {
    setSubmitting(true);
    setError(null);
    setCreated(null);
    try {
      const response = await fetch("/api/dropx/drops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset,
          amount: Number(amount),
          mode,
          maxClaims: mode === "rain" ? maxClaims : 1,
          timer,
          lockKind: lockEnabled ? "question" : "none",
          question: lockEnabled ? question : undefined,
          answer: lockEnabled ? answer : undefined,
        }),
      });
      const data = (await response.json()) as CreateDropResponse;
      if (!response.ok || !data.ok || !data.drop || !data.claimUrl) {
        setError(data.error ?? "The drop could not be created.");
        return;
      }
      setCreated(data);
    } catch {
      setError("Network error. Try creating the drop again.");
    } finally {
      setSubmitting(false);
    }
  }

  const shareText = created?.drop
    ? `I just dropped ${formatAmount(created.drop.amount, created.drop.asset)} ${
        created.drop.asset
      } on DropX. ${created.drop.mode === "all" ? "First click takes all" : `Rain split for ${created.drop.maxClaims} winners`} — self-destructs in ${
        DROP_TIMERS.find((entry) => entry.key === created.drop?.timerKey)?.label ?? "one hour"
      }.`
    : "";

  const xIntent = created?.claimUrl
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(
        created.claimUrl
      )}`
    : "#";

  return (
    <section id="drops" className="scroll-mt-28 space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Label className="text-[#93B4FF]">Module A</Label>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F3F5F7]">
            Self-Destructing Crypto Drop Link
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8A93A5]">
            Lock USDC or ETH behind one link. The secret rides in the URL fragment, so the claim
            page is the only thing that can open it. Unclaimed funds auto-refund to the sender.
          </p>
        </div>
        <StatusPill tone="blue">2% fee → jackpot</StatusPill>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel className="space-y-4">
          <Field label="Asset">
            <div className="grid grid-cols-2 gap-2">
              {(["USDC", "ETH"] as DropAsset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAsset(key)}
                  className={[
                    "h-11 rounded-lg border text-sm font-medium transition",
                    asset === key
                      ? "border-[#2563EB] bg-[#2563EB]/15 text-[#F3F5F7]"
                      : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2] hover:border-white/25",
                  ].join(" ")}
                >
                  {key}
                </button>
              ))}
            </div>
          </Field>

          <Field label={`Total amount (${asset})`} hint="Preview drops cap at 100,000 per link.">
            <div className="relative">
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                placeholder="250"
                className={`${dropxInput} pr-16`}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A93A5]">
                {asset}
              </span>
            </div>
          </Field>

          <Field label="Claim mode">
            <div className="grid gap-2">
              {MODES.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setMode(entry.key)}
                  className={[
                    "rounded-lg border px-3 py-2.5 text-left transition",
                    mode === entry.key
                      ? "border-[#C9A962]/60 bg-[#C9A962]/10"
                      : "border-white/[0.1] bg-[#07080C] hover:border-white/25",
                  ].join(" ")}
                >
                  <p className="text-sm font-medium text-[#F3F5F7]">{entry.label}</p>
                  <p className="text-xs text-[#8A93A5]">{entry.hint}</p>
                </button>
              ))}
            </div>
          </Field>

          {mode === "rain" ? (
            <Field label={`Winners · ${maxClaims}`} hint="Each winner gets an equal slice of the remaining pot.">
              <input
                type="range"
                min={2}
                max={50}
                value={maxClaims}
                onChange={(event) => setMaxClaims(Number(event.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </Field>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Self-destruct timer">
              <div className="grid grid-cols-3 gap-2">
                {DROP_TIMERS.map((entry) => (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setTimer(entry.key)}
                    className={[
                      "h-10 rounded-lg border text-xs font-medium transition",
                      timer === entry.key
                        ? "border-[#2563EB] bg-[#2563EB]/15 text-[#F3F5F7]"
                        : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2] hover:border-white/25",
                    ].join(" ")}
                  >
                    {entry.key}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Lock (optional)">
              <button
                type="button"
                onClick={() => setLockEnabled((value) => !value)}
                className={[
                  "flex h-10 w-full items-center justify-between rounded-lg border px-3 text-xs transition",
                  lockEnabled
                    ? "border-[#C9A962]/60 bg-[#C9A962]/10 text-[#E8D5A3]"
                    : "border-white/[0.1] bg-[#07080C] text-[#9AA3B2]",
                ].join(" ")}
              >
                <span>1-question trivia / secret</span>
                <span className="font-mono">{lockEnabled ? "ON" : "OFF"}</span>
              </button>
            </Field>
          </div>

          {lockEnabled ? (
            <div className="grid gap-3 rounded-lg border border-white/[0.08] bg-[#07080C] p-3 sm:grid-cols-2">
              <Field label="Question">
                <input
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  className={dropxInput}
                  placeholder="Who built DropX?"
                />
              </Field>
              <Field label="Answer (hashed server-side)">
                <input
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  className={dropxInput}
                  placeholder="quicksilver"
                  autoComplete="off"
                />
              </Field>
            </div>
          ) : null}

          {error ? <ErrorNote>{error}</ErrorNote> : null}

          <button
            type="button"
            onClick={() => void createDrop()}
            disabled={submitting}
            className={`${dropxBtnGold} w-full`}
          >
            {submitting ? "Minting link…" : "Generate drop link"}
          </button>
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Claim preview</Label>
            <StatusPill tone="gold">Live</StatusPill>
          </div>

          <div className="rounded-xl border border-[#C9A962]/25 bg-[#07080C] p-4">
            <p className={dropxLabel}>Drop value</p>
            <p className="mt-1 font-mono text-3xl text-[#F3F5F7]">
              {amountLabel}{" "}
              <span className="text-sm uppercase tracking-[0.16em] text-[#C9A962]">{asset}</span>
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-[#8A93A5]">
              <span>{mode === "all" ? "First click takes all" : `${maxClaims} rain winners`}</span>
              <span>{mode === "all" ? "1 slot" : `${perWinner} ${asset} each`}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-3">
              <span className={dropxLabel}>Self-destructs in</span>
              {previewBase ? (
                <Countdown target={previewExpiresAt} size="sm" />
              ) : (
                <span className="font-mono text-lg text-[#F3F5F7]">--:--</span>
              )}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#7C8697]">
            Anyone with the link sees this claim screen instantly. When the timer hits zero the
            escrow refunds the creator — no claim, no fee.
          </p>

          {created?.claimUrl && created.drop ? (
            <div className="space-y-3 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-4">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-emerald-200">Link ready</Label>
                <StatusPill tone="green">{created.mode === "contract" ? "On-chain" : "Preview"}</StatusPill>
              </div>
              <code className="block truncate rounded-lg bg-[#07080C] px-3 py-2 font-mono text-[11px] text-[#C9C2D6]">
                {created.claimUrl}
              </code>
              <p className="text-[11px] leading-relaxed text-[#8A93A5]">
                The secret lives after the <code className="font-mono">#</code> and is never sent to
                the server in plaintext.
              </p>
              <div className="flex flex-wrap gap-2">
                <CopyButton
                  value={created.claimUrl}
                  label="Copy link for X / Group chat"
                  copiedLabel="Copied"
                  className="flex-1"
                />
                <a href={xIntent} target="_blank" rel="noopener noreferrer" className={dropxBtn}>
                  Post to X
                </a>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
                <a
                  href={`/dropx/claim/${created.drop.id}#${created.secret ?? ""}`}
                  className="text-xs text-[#93B4FF] underline decoration-white/20 underline-offset-4"
                >
                  Open the claim page
                </a>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8A93A5]">
                  id {created.drop.id}
                </span>
              </div>
            </div>
          ) : (
            <a
              href={`${DROPX_PUBLIC_URL}/claim/preview`}
              onClick={(event) => event.preventDefault()}
              className={`${dropxBtnGhost} w-full cursor-not-allowed opacity-60`}
              aria-disabled
            >
              Generate a link to enable sharing
            </a>
          )}
        </Panel>
      </div>
    </section>
  );
}
