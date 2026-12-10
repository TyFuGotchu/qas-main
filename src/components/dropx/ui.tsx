"use client";

import clsx from "clsx";
import { useEffect, useState, type ReactNode } from "react";
import { formatCountdown } from "@/lib/dropx/jackpot";
import { msLeft } from "@/lib/dropx/format";

export const dropxBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 disabled:cursor-not-allowed disabled:opacity-45";

export const dropxBtnGold =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#C9A962]/60 bg-[#E8D5A3] px-5 text-sm font-semibold text-[#07080C] transition hover:bg-[#C9A962] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A962]/50 disabled:cursor-not-allowed disabled:opacity-45";

export const dropxBtnGhost =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.12] px-5 text-sm text-[#C9C2D6] transition hover:border-[#C9A962]/60 hover:text-[#E8D5A3] disabled:cursor-not-allowed disabled:opacity-45";

export const dropxInput =
  "h-11 w-full rounded-lg border border-white/[0.1] bg-[#07080C] px-3 text-sm text-[#F3F5F7] outline-none transition placeholder:text-[#5C6577] focus:border-[#2563EB]/70";

export const dropxLabel = "font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A93A5]";

export const dropxPanel =
  "rounded-2xl border border-white/[0.08] bg-[#0E1218]";

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx(dropxPanel, "p-5", className)}>{children}</div>;
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={clsx(dropxLabel, className)}>{children}</p>;
}

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "gold" | "blue" | "green" | "red";
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    neutral: "border-white/[0.14] text-[#9AA3B2]",
    gold: "border-[#C9A962]/50 bg-[#C9A962]/10 text-[#E8D5A3]",
    blue: "border-[#2563EB]/50 bg-[#2563EB]/10 text-[#93B4FF]",
    green: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
    red: "border-rose-400/40 bg-rose-400/10 text-rose-200",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em]",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

export function CopyButton({
  value,
  label = "Copy link",
  copiedLabel = "Copied",
  className,
  disabled,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled}
      className={clsx(dropxBtnGold, "whitespace-nowrap", className)}
    >
      {copied ? copiedLabel : label}
    </button>
  );
}

/** Ticking MM:SS clock. Renders a stable placeholder until mounted. */
export function Countdown({
  target,
  className,
  size = "md",
}: {
  target: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-5xl",
  } as const;

  return (
    <span
      className={clsx(
        "font-mono tabular-nums tracking-tight text-[#F3F5F7]",
        sizes[size],
        className
      )}
      suppressHydrationWarning
    >
      {now === null ? "--:--" : formatCountdown(msLeft(target, now))}
    </span>
  );
}

export function CountdownRow({
  label,
  target,
  className,
}: {
  label: string;
  target: number;
  className?: string;
}) {
  return (
    <div className={clsx("flex items-center justify-between gap-3", className)}>
      <Label>{label}</Label>
      <Countdown target={target} size="sm" />
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("space-y-2", className)}>
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-[#7C8697]">{hint}</p> : null}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
      {children}
    </p>
  );
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
      {children}
    </p>
  );
}
