const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const TX_HASH_PATTERN = /^0x[a-fA-F0-9]{64}$/;

export function isEvmAddress(value: unknown): value is string {
  return typeof value === "string" && ADDRESS_PATTERN.test(value.trim());
}

export function isTxHash(value: unknown): value is string {
  return typeof value === "string" && TX_HASH_PATTERN.test(value.trim());
}

export function normalizeAddress(value: string): `0x${string}` {
  return value.trim().toLowerCase() as `0x${string}`;
}

export function shortAddress(value: string, visible = 4): string {
  const trimmed = value.trim();
  if (trimmed.length <= visible * 2 + 2) return trimmed;
  return `${trimmed.slice(0, visible + 2)}…${trimmed.slice(-visible)}`;
}
