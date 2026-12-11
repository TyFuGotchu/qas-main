export interface BadgeInput {
  score: number | null;
  status: string | null;
  founding: boolean;
  junk: boolean;
}

function colorFor(input: BadgeInput): string {
  if (input.junk || input.score === 0) return "#ef4444";
  if (input.score == null) return "#7d8590";
  if (input.score >= 80) return "#22c55e";
  if (input.score >= 50) return "#eab308";
  return "#ef4444";
}

function xml(value: string): string {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char] ?? char));
}

export function badgeMessage(input: BadgeInput): string {
  if (input.junk) return "unreachable";
  if (input.score == null) return "not validated";
  const status = input.status || "scored";
  return `${input.score} ${status}`;
}

/** Pure SVG. No external fonts or images. */
export function badgeSvg(input: BadgeInput): string {
  const message = badgeMessage(input);
  const color = colorFor(input);
  const star = input.founding ? "★ " : "";
  const label = `${star}Valid8`;
  const width = 108 + message.length * 7;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${xml(`${label} ${message}`)}">
  <rect width="${width}" height="20" rx="3" fill="#0d1117"/>
  <rect width="62" height="20" fill="#11161d"/>
  <rect x="62" width="${width - 62}" height="20" fill="${color}"/>
  <text x="31" y="14" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" fill="#e6edf3">${xml(label)}</text>
  <text x="${62 + (width - 62) / 2}" y="14" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" fill="#07090c">${xml(message)}</text>
</svg>`;
}

export function badgeJson(input: BadgeInput): { schemaVersion: 1; label: string; message: string; color: string } {
  return {
    schemaVersion: 1,
    label: "Valid8",
    message: badgeMessage(input),
    color: colorFor(input),
  };
}
