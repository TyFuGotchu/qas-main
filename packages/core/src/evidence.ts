import { keccak256, toBytes } from "viem";
import { RUBRIC_ID, type Breakdown } from "./scoring";

export interface EvidenceObject {
  rubric: typeof RUBRIC_ID;
  agentId: number;
  agentURI: string;
  probedAt: number;
  score: number;
  breakdown: Breakdown;
  measurements: Record<string, unknown>;
}

/** Sorted keys, no insignificant whitespace. Arrays keep their order. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(",")}}`;
}

export function responseHashOf(evidence: EvidenceObject): `0x${string}` {
  return keccak256(toBytes(canonicalJson(evidence)));
}
