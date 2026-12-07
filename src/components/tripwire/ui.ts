export const PANEL = "rounded-[16px] border border-white/[0.1] bg-[#0B0D12]";

export const LABEL = "font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A8494]";

export const INPUT =
  "w-full rounded-[6px] border border-white/[0.12] bg-[#070A0F] px-3 py-2 font-mono text-xs text-[#F3F5F7] outline-none transition-colors placeholder:text-[#5B6472] focus:border-[#7FE7DC]/50";

export const PRIMARY =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[6px] border border-[#7FE7DC]/30 bg-[#101820] px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7FE7DC] transition-colors hover:border-[#7FE7DC]/60 disabled:cursor-not-allowed disabled:opacity-40";

export const SECONDARY =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[6px] border border-white/[0.12] px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9C2D6] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC] disabled:cursor-not-allowed disabled:opacity-40";

export const CHIP =
  "inline-flex items-center gap-1 rounded-[4px] border border-white/[0.1] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#9AA3B2]";

export const LEVEL_COLORS: Record<string, string> = {
  low: "#34D399",
  moderate: "#FBBF24",
  high: "#FB923C",
  critical: "#F87171",
};
