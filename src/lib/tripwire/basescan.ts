import { TRIPWIRE_BURN_ADDRESS, TRIPWIRE_TOKEN_ADDRESS } from "./config";

const BASESCAN_API = "https://api.basescan.org/api";

export interface BaseScanContractInfo {
  verified: boolean;
  contractName: string | null;
  proxy: boolean | null;
  implementation: string | null;
  creator: string | null;
}

interface SourceCodeRow {
  SourceCode?: string;
  ContractName?: string;
  Proxy?: string;
  Implementation?: string;
  ABI?: string;
}

export interface OutboundTransfer {
  hash: string;
  to: string;
  value: string;
  timestamp: number;
}

export interface OutboundTransferResult {
  available: boolean;
  transfers: OutboundTransfer[];
}

export function hasBaseScanKey(): boolean {
  return Boolean(process.env.BASESCAN_API_KEY?.trim());
}

function apiKey(): string {
  return process.env.BASESCAN_API_KEY?.trim() ?? "";
}

async function readJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(9_000),
      next: { revalidate: 120 },
    });
    if (!response.ok) return null;
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function fetchBaseScanContractInfo(address: string): Promise<BaseScanContractInfo | null> {
  const key = apiKey();
  if (!key) return null;

  const sourceUrl = `${BASESCAN_API}?module=contract&action=getsourcecode&address=${encodeURIComponent(
    address
  )}&apikey=${key}`;
  const creationUrl = `${BASESCAN_API}?module=contract&action=getcontractcreation&contractaddresses=${encodeURIComponent(
    address
  )}&apikey=${key}`;

  const [sourcePayload, creationPayload] = await Promise.all([
    readJson(sourceUrl),
    readJson(creationUrl),
  ]);

  if (!sourcePayload && !creationPayload) return null;

  const rows = Array.isArray(sourcePayload?.result)
    ? (sourcePayload?.result as SourceCodeRow[])
    : [];
  const row = rows[0];

  let creator: string | null = null;
  if (Array.isArray(creationPayload?.result)) {
    const creation = (creationPayload?.result as Array<{ contractCreator?: string }>)[0];
    if (typeof creation?.contractCreator === "string") {
      creator = creation.contractCreator.toLowerCase();
    }
  }

  if (!row) {
    return {
      verified: false,
      contractName: null,
      proxy: null,
      implementation: null,
      creator,
    };
  }

  const source = typeof row.SourceCode === "string" ? row.SourceCode.trim() : "";
  const implementation =
    typeof row.Implementation === "string" && row.Implementation.trim() !== ""
      ? row.Implementation.toLowerCase()
      : null;

  return {
    verified: source.length > 0 && source !== "0",
    contractName: typeof row.ContractName === "string" && row.ContractName ? row.ContractName : null,
    proxy: typeof row.Proxy === "string" ? row.Proxy === "1" : null,
    implementation,
    creator,
  };
}

/**
 * Any $TRIPWIRE leaving the wallet after a pledge starts counts as a sell,
 * except a transfer to the burn address (a burn is not a sell).
 */
export async function fetchOutboundTokenTransfers(
  wallet: string,
  sinceMs: number
): Promise<OutboundTransferResult> {
  const key = apiKey();
  if (!key) return { available: false, transfers: [] };

  const url =
    `${BASESCAN_API}?module=account&action=tokentx` +
    `&contractaddress=${TRIPWIRE_TOKEN_ADDRESS}` +
    `&address=${encodeURIComponent(wallet)}` +
    `&page=1&offset=100&sort=desc&apikey=${key}`;

  const payload = await readJson(url);
  if (!payload) return { available: false, transfers: [] };

  if (payload.status === "0") {
    const message = typeof payload.message === "string" ? payload.message : "";
    if (/no transactions found/i.test(message)) return { available: true, transfers: [] };
    return { available: false, transfers: [] };
  }

  const rows = Array.isArray(payload.result)
    ? (payload.result as Array<{
        hash?: string;
        from?: string;
        to?: string;
        value?: string;
        timeStamp?: string;
      }>)
    : [];

  const normalizedWallet = wallet.toLowerCase();
  const burn = TRIPWIRE_BURN_ADDRESS.toLowerCase();

  const transfers = rows
    .filter((row) => {
      if (typeof row.hash !== "string" || typeof row.to !== "string") return false;
      if (typeof row.from !== "string" || row.from.toLowerCase() !== normalizedWallet) return false;
      const to = row.to.toLowerCase();
      if (to === normalizedWallet || to === burn) return false;
      const timestamp = Number(row.timeStamp ?? 0) * 1000;
      return Number.isFinite(timestamp) && timestamp >= sinceMs;
    })
    .map((row) => ({
      hash: String(row.hash),
      to: String(row.to).toLowerCase(),
      value: String(row.value ?? "0"),
      timestamp: Number(row.timeStamp ?? 0) * 1000,
    }));

  return { available: true, transfers };
}
