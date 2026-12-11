/** Rubric rubric-v1. Pure functions. No I/O. */

import { IDENTITY_REGISTRY } from "./constants";

export const RUBRIC_ID = "rubric-v1" as const;

export const DISCLAIMER =
  "Automated technical health check at the time shown. Not an audit, endorsement, or financial advice.";

export const REGISTRATION_TYPE =
  "https://eips.ethereum.org/EIPS/eip-8004#registration-v1";

export const AGENT_REGISTRY_CAIP = `eip155:8453:${IDENTITY_REGISTRY}`;

export type Liveness = "up" | "gated" | "down";
export type ProtocolKind = "mcp" | "a2a" | "openapi" | "web" | "none";
export type StatusLabel = "Healthy" | "Degraded" | "Poor" | "Unreachable";

export interface ScoreInput {
  registrationResolved: boolean;
  registrationJsonValid: boolean;
  eipFieldsOk: boolean;
  nameDescriptionOk: boolean;
  hasHttpEndpoint: boolean;
  liveness: Liveness;
  protocol: ProtocolKind;
  domainVerified: boolean;
  /** Median latency in ms. Null when this probe timed nothing. */
  latencyMs: number | null;
  /** Prior 7-day liveness results. Fewer than 3 awards a neutral 5. */
  historyLiveness: boolean[];
  junk?: boolean;
}

export interface Breakdown {
  registration: number;
  endpoint: number;
  liveness: number;
  protocol: number;
  domain: number;
  latency: number;
  consistency: number;
  caps_applied: string[];
  insufficient_history: boolean;
}

export interface ScoreResult {
  rubric: typeof RUBRIC_ID;
  score: number;
  status: StatusLabel;
  breakdown: Breakdown;
}

const PLACEHOLDERS = new Set([
  "test",
  "todo",
  "placeholder",
  "agent",
  "untitled",
  "name",
  "n/a",
  "na",
  "unknown",
  "lorem ipsum",
  "tbd",
  "none",
  "null",
  "undefined",
  "xxx",
  "sample",
  "description",
]);

export function isPlaceholderText(value: string | null | undefined): boolean {
  const text = (value ?? "").trim().toLowerCase();
  if (text.length < 2) return true;
  return PLACEHOLDERS.has(text);
}

export function nameAndDescriptionOk(
  name: string | null | undefined,
  description: string | null | undefined
): boolean {
  return !isPlaceholderText(name) && !isPlaceholderText(description);
}

export function median(values: number[]): number | null {
  const sorted = values.filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function registrationPoints(input: ScoreInput): number {
  if (!input.registrationResolved) return 0;
  let points = 5;
  if (input.registrationJsonValid) points += 3;
  if (input.eipFieldsOk) points += 4;
  if (input.nameDescriptionOk) points += 3;
  return points;
}

export function latencyPoints(ms: number | null): number {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return 0;
  if (ms <= 800) return 10;
  if (ms <= 2500) return 6;
  if (ms <= 8000) return 2;
  return 0;
}

export function consistencyPoints(history: boolean[]): {
  points: number;
  insufficient: boolean;
} {
  if (history.length < 3) return { points: 5, insufficient: true };
  const up = history.filter(Boolean).length;
  return { points: Math.round((up / history.length) * 10), insufficient: false };
}

export function protocolPoints(protocol: ProtocolKind): number {
  if (protocol === "mcp" || protocol === "a2a") return 25;
  if (protocol === "openapi") return 18;
  if (protocol === "web") return 8;
  return 0;
}

export function statusLabel(score: number, junk = false): StatusLabel {
  if (junk || score <= 0) return "Unreachable";
  if (score >= 80) return "Healthy";
  if (score >= 50) return "Degraded";
  return "Poor";
}

export function scoreAgent(input: ScoreInput): ScoreResult {
  const caps: string[] = [];
  const consistency = consistencyPoints(input.historyLiveness ?? []);
  const breakdown: Breakdown = {
    registration: registrationPoints(input),
    endpoint: input.hasHttpEndpoint ? 5 : 0,
    liveness: input.liveness === "up" ? 25 : input.liveness === "gated" ? 12 : 0,
    protocol: protocolPoints(input.protocol),
    domain: input.domainVerified ? 10 : 0,
    latency: latencyPoints(input.latencyMs),
    consistency: consistency.points,
    caps_applied: caps,
    insufficient_history: consistency.insufficient,
  };
  let total =
    breakdown.registration +
    breakdown.endpoint +
    breakdown.liveness +
    breakdown.protocol +
    breakdown.domain +
    breakdown.latency +
    breakdown.consistency;

  if (!input.registrationResolved && total > 15) {
    total = 15;
    caps.push("registration_unresolved_cap_15");
  }
  if (input.liveness !== "up" && total > 40) {
    total = 40;
    caps.push("no_live_endpoint_cap_40");
  }
  if (input.junk) {
    total = 0;
    caps.push("junk");
  }
  total = Math.max(0, Math.min(100, Math.round(total)));
  return {
    rubric: RUBRIC_ID,
    score: total,
    status: statusLabel(total, Boolean(input.junk)),
    breakdown,
  };
}

export interface RegistrationService {
  name: string;
  endpoint: string;
}

export function parseRegistration(json: unknown): {
  eipFieldsOk: boolean;
  nameDescriptionOk: boolean;
  name: string;
  description: string;
  image: string;
  x402: boolean;
  active: boolean | null;
  services: RegistrationService[];
} {
  const empty = {
    eipFieldsOk: false,
    nameDescriptionOk: false,
    name: "",
    description: "",
    image: "",
    x402: false,
    active: null as boolean | null,
    services: [] as RegistrationService[],
  };
  if (!json || typeof json !== "object" || Array.isArray(json)) return empty;
  const rec = json as Record<string, unknown>;
  const name = typeof rec.name === "string" ? rec.name : "";
  const description = typeof rec.description === "string" ? rec.description : "";
  const image = typeof rec.image === "string" ? rec.image : "";
  const services: RegistrationService[] = [];
  if (Array.isArray(rec.services)) {
    for (const item of rec.services) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      if (typeof row.name !== "string" || typeof row.endpoint !== "string") continue;
      services.push({ name: row.name, endpoint: row.endpoint });
    }
  }
  const typeOk = rec.type === REGISTRATION_TYPE;
  const eipFieldsOk = typeOk && name.length > 0 && description.length > 0 && services.length > 0;
  return {
    eipFieldsOk,
    nameDescriptionOk: nameAndDescriptionOk(name, description),
    name,
    description,
    image,
    x402: rec.x402Support === true,
    active: typeof rec.active === "boolean" ? rec.active : null,
    services,
  };
}
