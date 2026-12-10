/**
 * DropX configuration. This module is deliberately self-contained: DropX shares
 * no constants, state, or environment variables with the Tripwire terminal.
 */
import type { DropAsset, DropTimerKey, DuelAsset } from "./types";

const ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function readAddress(value: string | undefined): `0x${string}` | null {
  const candidate = (value ?? "").trim();
  return ADDRESS_PATTERN.test(candidate) ? (candidate as `0x${string}`) : null;
}

/** $DROPX on Base. Driven only by NEXT_PUBLIC_DROPX_CONTRACT. */
export const DROPX_TOKEN_ADDRESS = readAddress(process.env.NEXT_PUBLIC_DROPX_CONTRACT);

/** DropXEscrow deployment. Unset means the terminal runs in interactive preview mode. */
export const DROPX_ESCROW_ADDRESS = readAddress(process.env.NEXT_PUBLIC_DROPX_ESCROW_ADDRESS);

export const DROPX_CHAIN_ID = 8453;
export const DROPX_CHAIN_HEX = "0x2105";
export const DROPX_CHAIN_NAME = "Base";
export const DROPX_TOKEN_DECIMALS = 18;

/** Holder Pro Perks start here: 100,000 $DROPX. */
export const DROPX_HOLDER_THRESHOLD = 100_000;
/** 100,000 * 1e18 as a raw uint256 string (tsconfig targets ES5, so no literals). */
export const DROPX_HOLDER_THRESHOLD_RAW = BigInt("100000000000000000000000");

/** Preview until an escrow address exists. No mainnet deployment is required. */
export const DROPX_VIEW_MODE: "preview" | "contract" = DROPX_ESCROW_ADDRESS
  ? "contract"
  : "preview";

export const DROPX_PUBLIC_URL = "https://quicksilveralgo.com/dropx";

export const DROPX_CLANKER_URL = DROPX_TOKEN_ADDRESS
  ? `https://clanker.world/clanker/${DROPX_TOKEN_ADDRESS}`
  : "https://clanker.world";

export const DROPX_BASESCAN_TOKEN_URL = DROPX_TOKEN_ADDRESS
  ? `https://basescan.org/token/${DROPX_TOKEN_ADDRESS}`
  : "https://basescan.org";

export const DROPX_BASESCAN_ESCROW_URL = DROPX_ESCROW_ADDRESS
  ? `https://basescan.org/address/${DROPX_ESCROW_ADDRESS}`
  : null;

export const DROPX_RPC_URL = (process.env.NEXT_PUBLIC_BASE_RPC_URL ?? "https://mainnet.base.org").trim();

/** Circle-issued USDC on Base. Used for duel stakes and USDC drops. */
export const USDC_BASE_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

export const DROPX_PROTOCOL_FEE_BPS = 200;
export const DROPX_HOLDER_FEE_BPS = 0;
export const DROPX_GOLDEN_LINK_ODDS = 500;
export const DROPX_MAX_RAIN_WINNERS = 50;
export const DROPX_MIN_RAIN_WINNERS = 2;
export const DROPX_MAX_DROP_AMOUNT = 100_000;
export const DROPX_ACCEPT_WINDOW_MS = 30 * 60 * 1000;

export const DROP_TIMERS: ReadonlyArray<{ key: DropTimerKey; label: string; ms: number }> = [
  { key: "10m", label: "10 minutes", ms: 10 * 60 * 1000 },
  { key: "1h", label: "1 hour", ms: 60 * 60 * 1000 },
  { key: "24h", label: "24 hours", ms: 24 * 60 * 60 * 1000 },
];

export const DROP_ASSETS: ReadonlyArray<{ key: DropAsset; label: string; unit: string }> = [
  { key: "USDC", label: "USDC", unit: "USDC on Base" },
  { key: "ETH", label: "ETH", unit: "ETH on Base" },
];

export const DUEL_ASSETS: ReadonlyArray<{ key: DuelAsset; label: string }> = [
  { key: "BTC", label: "BTC" },
  { key: "ETH", label: "ETH" },
  { key: "SOL", label: "SOL" },
  { key: "BASE", label: "BASE" },
  { key: "CUSTOM", label: "Custom CA" },
];

export const DUEL_STAKES = [10, 25, 50, 100] as const;

export const DROPX_HOLDER_PERKS = [
  "0% creator fee on every drop and duel",
  "Multi-claim rain drops up to 50 winners",
  "2x Golden Link jackpot trigger odds",
] as const;

export const DROPX_NOTE =
  "DropX is a self-custody escrow and jackpot protocol on Base. Nothing here is financial advice. Preview mode records are simulated and reset when the server restarts.";
