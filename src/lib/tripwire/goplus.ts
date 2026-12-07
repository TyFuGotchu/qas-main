import { TRIPWIRE_CHAIN_ID } from "./config";

const GOPLUS_BASE = "https://api.gopluslabs.io/api/v1/token_security";

export interface GoPlusSnapshot {
  honeypot: boolean | null;
  cannotBuy: boolean | null;
  cannotSellAll: boolean | null;
  buyTaxPct: number | null;
  sellTaxPct: number | null;
  openSource: boolean | null;
  proxy: boolean | null;
  mintable: boolean | null;
  ownerChangeBalance: boolean | null;
  hiddenOwner: boolean | null;
  canTakeBackOwnership: boolean | null;
  selfdestruct: boolean | null;
  transferPausable: boolean | null;
  blacklist: boolean | null;
  tradingCooldown: boolean | null;
  antiWhaleModifiable: boolean | null;
  holderCount: number | null;
  lpLockedPct: number | null;
  ownerAddress: string | null;
  creatorAddress: string | null;
  totalSupply: string | null;
}

interface GoPlusLpHolder {
  address?: string;
  is_locked?: number | string | boolean;
  percent?: string | number;
  tag?: string;
}

interface GoPlusTokenResult {
  is_honeypot?: string | number;
  cannot_buy?: string | number;
  cannot_sell_all?: string | number;
  buy_tax?: string | number;
  sell_tax?: string | number;
  is_open_source?: string | number;
  is_proxy?: string | number;
  is_mintable?: string | number;
  owner_change_balance?: string | number;
  hidden_owner?: string | number;
  can_take_back_ownership?: string | number;
  selfdestruct?: string | number;
  transfer_pausable?: string | number;
  is_blacklisted?: string | number;
  trading_cooldown?: string | number;
  anti_whale_modifiable?: string | number;
  holder_count?: string | number;
  lp_holders?: GoPlusLpHolder[];
  owner_address?: string;
  creator_address?: string;
  total_supply?: string;
}

function toBoolean(value: unknown): boolean | null {
  if (value === "1" || value === 1 || value === true) return true;
  if (value === "0" || value === 0 || value === false) return false;
  return null;
}

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** GoPlus reports tax as a fraction ("0.05" = 5%). Normalise to percent. */
function toTaxPercent(value: unknown): number | null {
  const parsed = toNumber(value);
  if (parsed === null) return null;
  const pct = parsed <= 1 ? parsed * 100 : parsed;
  return Math.round(pct * 100) / 100;
}

function lockedLpPercent(holders: GoPlusLpHolder[] | undefined): number | null {
  if (!Array.isArray(holders) || holders.length === 0) return null;
  let locked = 0;
  for (const holder of holders) {
    if (toBoolean(holder.is_locked) !== true) continue;
    const percent = toNumber(holder.percent);
    if (percent === null) continue;
    locked += percent <= 1 ? percent * 100 : percent;
  }
  return Math.min(100, Math.round(locked * 100) / 100);
}

export async function fetchGoPlusSecurity(address: string): Promise<GoPlusSnapshot | null> {
  const url = `${GOPLUS_BASE}/${TRIPWIRE_CHAIN_ID}?contract_addresses=${encodeURIComponent(address)}`;

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(9_000),
      next: { revalidate: 45 },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      code?: number;
      result?: Record<string, GoPlusTokenResult>;
    };
    const result = payload.result?.[address.toLowerCase()];
    if (!result) return null;

    return {
      honeypot: toBoolean(result.is_honeypot),
      cannotBuy: toBoolean(result.cannot_buy),
      cannotSellAll: toBoolean(result.cannot_sell_all),
      buyTaxPct: toTaxPercent(result.buy_tax),
      sellTaxPct: toTaxPercent(result.sell_tax),
      openSource: toBoolean(result.is_open_source),
      proxy: toBoolean(result.is_proxy),
      mintable: toBoolean(result.is_mintable),
      ownerChangeBalance: toBoolean(result.owner_change_balance),
      hiddenOwner: toBoolean(result.hidden_owner),
      canTakeBackOwnership: toBoolean(result.can_take_back_ownership),
      selfdestruct: toBoolean(result.selfdestruct),
      transferPausable: toBoolean(result.transfer_pausable),
      blacklist: toBoolean(result.is_blacklisted),
      tradingCooldown: toBoolean(result.trading_cooldown),
      antiWhaleModifiable: toBoolean(result.anti_whale_modifiable),
      holderCount: toNumber(result.holder_count),
      lpLockedPct: lockedLpPercent(result.lp_holders),
      ownerAddress: typeof result.owner_address === "string" ? result.owner_address.toLowerCase() : null,
      creatorAddress:
        typeof result.creator_address === "string" ? result.creator_address.toLowerCase() : null,
      totalSupply: typeof result.total_supply === "string" ? result.total_supply : null,
    };
  } catch {
    return null;
  }
}
