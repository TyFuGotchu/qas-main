export const PANEL = "qs-panel";

export const LABEL = "qs-label";

export const INPUT =
  "w-full rounded-[10px] border border-[var(--qs-border)] bg-[var(--qs-bg)] px-3 py-2 text-[13px] text-white outline-none transition-colors placeholder:text-[var(--qs-muted)] focus:border-[var(--qs-accent)]";

export const PRIMARY =
  "qs-btn h-9 shrink-0 px-4 disabled:cursor-not-allowed disabled:opacity-40";

export const SECONDARY =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[var(--qs-border)] bg-transparent px-3 text-[13px] font-semibold text-[var(--qs-text)] transition-colors hover:border-[var(--qs-accent)] hover:text-[var(--qs-accent-2)] disabled:cursor-not-allowed disabled:opacity-40";

export const CHIP = "qs-pill text-[11px]";

export const LEVEL_COLORS: Record<string, string> = {
  low: "#22C55E",
  moderate: "#F59E0B",
  high: "#FB923C",
  critical: "#EF4444",
};
