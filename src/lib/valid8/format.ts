/** Public index stat. The 50K figure is agents in the registry, not health scores. */
export function agentIndexLine(indexed: number): string {
  if (Number.isFinite(indexed) && indexed >= 50_000) return "50K+ agents indexed";
  if (!Number.isFinite(indexed) || indexed < 0) return "Agents indexed";
  return `${indexed.toLocaleString("en-US")} agents indexed`;
}

export function scoredLine(scored: number): string {
  const count = Number.isFinite(scored) && scored >= 0 ? scored : 0;
  return `${count.toLocaleString("en-US")} scored`;
}

export function formatLaunchEt(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "—";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const clock = `${get("hour")}:${get("minute")} ${get("dayPeriod")}`;
  return `${get("weekday")}, ${get("month")} ${get("day")}, ${clock} ET`;
}

export function formatLaunchUtc(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "—";
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted} UTC`;
}

export function ago(unix: number | null): string {
  if (!unix) return "—";
  const delta = Math.max(0, Math.floor(Date.now() / 1000) - unix);
  if (delta < 90) return `${delta}s ago`;
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`;
  if (delta < 86400) return `${Math.floor(delta / 3600)}h ago`;
  return `${Math.floor(delta / 86400)}d ago`;
}

export function num(value: number | null | undefined, digits = 0): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return digits > 0 ? value.toFixed(digits) : String(Math.round(value));
}

export function sparkline(values: number[], width = 96, height = 28): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = max === min ? height / 2 : height - ((value - min) / (max - min)) * (height - 2) - 1;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}
