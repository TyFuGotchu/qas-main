const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (value > 0 && value < 0.01) return `$${value.toPrecision(3)}`;
  return usdFormatter.format(value);
}

export function formatUsdPrice(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const parsed = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(parsed)) return "—";
  if (parsed > 0 && parsed < 0.0001) return `$${parsed.toPrecision(4)}`;
  return formatUsd(parsed);
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return compactFormatter.format(value);
}

export function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function formatTokenAmount(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const parsed = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(parsed)) return "—";
  const absolute = Math.abs(parsed);
  if (absolute >= 1_000_000) return compactFormatter.format(parsed);
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: absolute >= 100 ? 0 : 2,
  }).format(parsed);
}

export function formatExactTokens(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const parsed = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(parsed)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(parsed);
}

export function formatPercentValue(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}%`;
}

export function shortTx(hash: string): string {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}
