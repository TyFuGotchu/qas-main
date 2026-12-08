/**
 * Tripwire Sector Control — supply-safe King of the Hill rules.
 *
 * This module is intentionally free of Prisma, viem, and Node-only imports so
 * the same rule set powers the API routes and the client UI. Every burn figure
 * below is a $TRIPWIRE token amount.
 */

export const GRID_COLUMNS = ["A", "B", "C", "D", "E"] as const;
export const GRID_ROWS = [1, 2, 3, 4, 5] as const;

export type GridRing = "outer" | "inner" | "core";
export type GridActionKind = "capture" | "fortify" | "mine";

export const CORE_TILE_ID = "C3";

export const CORE_CAPTURE_COST_TOKENS = 5_000;
export const INNER_CAPTURE_COST_TOKENS = 2_500;
export const OUTER_CAPTURE_COST_TOKENS = 1_000;

/** Hard cap on a single tile's shield. Shields cannot escalate past this. */
export const SHIELD_CAP_TOKENS = 25_000;

export const MIN_FORTIFY_TOKENS = 500;
export const MINE_COST_TOKENS = 1_000;
/** Extra burn charged when flipping a tile that has a mine armed. */
export const MINE_SURCHARGE_TOKENS = 1_500;

export const MAX_ACTIONS_PER_WALLET_PER_ROUND = 5;

/** 5% of the 1,000,000,000 total supply. The global circuit breaker. */
export const GRID_BURN_CAP_TOKENS = 50_000_000;
export const TRIPWIRE_TOTAL_SUPPLY_TOKENS = 1_000_000_000;

export const GRID_ROUND_MS = 60 * 60 * 1000;
/** Active shields are cut in half when a new hourly round opens. */
export const SHIELD_DECAY_FACTOR = 0.5;

/** Rank 13+ (Quant Sentinel and above) can arm a mine. */
export const MINE_MIN_TIER_RANK = 13;

export const GRID_FEED_LIMIT = 15;
export const COMMANDER_LIMIT = 5;

/** Shield is the effective defence; the C3 flip cost is 1.1x that, rounded up to 100. */
export const CAPTURE_SHIELD_MULTIPLE = 1.1;

export function tileIdAt(columnIndex: number, rowIndex: number): string {
  const column = GRID_COLUMNS[columnIndex];
  const row = GRID_ROWS[rowIndex];
  return `${column}${row}`;
}

/** A1..E5, column-major so the grid reads like a tactical map. */
export const GRID_TILE_IDS: readonly string[] = GRID_COLUMNS.flatMap((column, columnIndex) =>
  GRID_ROWS.map((row, rowIndex) => tileIdAt(columnIndex, rowIndex))
);

const CENTER_INDEX = 2;

export function ringForTile(tileId: string): GridRing {
  const columnIndex = GRID_COLUMNS.indexOf(tileId[0] as (typeof GRID_COLUMNS)[number]);
  const rowIndex = GRID_ROWS.indexOf(Number(tileId[1]) as (typeof GRID_ROWS)[number]);
  if (columnIndex < 0 || rowIndex < 0) return "outer";

  const distance = Math.max(
    Math.abs(columnIndex - CENTER_INDEX),
    Math.abs(rowIndex - CENTER_INDEX)
  );

  if (distance === 0) return "core";
  return distance === 1 ? "inner" : "outer";
}

export function isInnerRing(tileId: string): boolean {
  return ringForTile(tileId) === "inner";
}

export function baseCaptureCost(tileId: string): number {
  const ring = ringForTile(tileId);
  if (ring === "core") return CORE_CAPTURE_COST_TOKENS;
  if (ring === "inner") return INNER_CAPTURE_COST_TOKENS;
  return OUTER_CAPTURE_COST_TOKENS;
}

/**
 * Recon (rank 0–6) 1.00x · Operator (7–12) 1.15x · Quant Sentinel+ (13+) 1.30x.
 * Unranked wallets hold no ladder rank and get the base 1.00x.
 */
export function shieldMultiplierForRank(rank: number): number {
  if (rank >= MINE_MIN_TIER_RANK) return 1.3;
  if (rank >= 7) return 1.15;
  return 1;
}

export function effectiveShieldFor(shieldAmount: number, rank: number): number {
  const raw = Math.max(0, shieldAmount) * shieldMultiplierForRank(rank);
  return Math.min(SHIELD_CAP_TOKENS, Math.round(raw * 100) / 100);
}

function roundToHundred(value: number): number {
  return Math.ceil(value / 100) * 100;
}

/**
 * Burn required to flip an occupied enemy tile:
 * min(25,000, ceil((effectiveShield * 1.1) / 100) * 100) + 1,500 when mined.
 * A zero-shield tile never flips for free — the ring base cost is the floor.
 */
export function captureCostAgainst(input: {
  tileId: string;
  effectiveShield: number;
  mined: boolean;
}): number {
  const contested = Math.min(
    SHIELD_CAP_TOKENS,
    roundToHundred(Math.max(0, input.effectiveShield) * CAPTURE_SHIELD_MULTIPLE)
  );
  const floor = baseCaptureCost(input.tileId);
  const cost = Math.max(floor, contested);
  return cost + (input.mined ? MINE_SURCHARGE_TOKENS : 0);
}

/** Burn required to take a tile as it stands right now. */
export function nextCaptureCost(tile: {
  tileId: string;
  ownerWallet: string | null;
  effectiveShield: number;
  mined: boolean;
}): number {
  if (!tile.ownerWallet) return baseCaptureCost(tile.tileId);
  return captureCostAgainst(tile);
}

/** Shield gain from a fortify burn, clamped to the tile cap. */
export function shieldAfterFortify(shieldAmount: number, burnTokens: number): number {
  return Math.min(SHIELD_CAP_TOKENS, Math.max(0, shieldAmount) + Math.max(0, burnTokens));
}

export function roundNumberFor(date: Date): number {
  return Math.floor(date.getTime() / GRID_ROUND_MS);
}

export function roundBounds(roundNumber: number): { startedAt: Date; endsAt: Date } {
  const startedAt = new Date(roundNumber * GRID_ROUND_MS);
  return { startedAt, endsAt: new Date(startedAt.getTime() + GRID_ROUND_MS) };
}

export function secondsRemaining(endsAt: Date, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / 1000));
}

export interface GridTileState {
  tileId: string;
  ring: GridRing;
  ownerWallet: string | null;
  ownerTierRank: number;
  shieldAmount: number;
  effectiveShield: number;
  mined: boolean;
  capturedAt: string | null;
  updatedAt: string;
}

export interface GridTileView extends GridTileState {
  nextCaptureCost: number;
  fortifyMinCost: number;
  shieldCap: number;
  shieldMultiplier: number;
}

export interface GridActionView {
  id: string;
  txHash: string;
  wallet: string;
  tileId: string;
  action: GridActionKind;
  burnedAmount: number;
  roundNumber: number;
  createdAt: string;
}

export interface GridCommanderRow {
  wallet: string;
  coreWins: number;
  totalBurned: number;
}

export interface GridWalletView {
  address: string;
  tierRank: number;
  shieldMultiplier: number;
  actionsUsed: number;
  actionsRemaining: number;
  ownedTileIds: string[];
  ownsInnerRing: boolean;
  canAttackCore: boolean;
}

export interface GridRoundView {
  roundNumber: number;
  startedAt: string;
  endsAt: string;
  secondsRemaining: number;
  settled: boolean;
  winnerWallet: string | null;
  winnerTile: string;
  totalBurnedInRound: number;
}

export interface GridState {
  round: GridRoundView;
  tiles: GridTileView[];
  actions: GridActionView[];
  commanders: GridCommanderRow[];
  core: GridTileView;
  wallet: GridWalletView | null;
  totalBurnedAllTime: number;
  totalBurnedInRound: number;
  burnCapTokens: number;
  burnCapRemaining: number;
  burnCapReached: boolean;
  rules: {
    maxActionsPerRound: number;
    shieldCapTokens: number;
    mineSurchargeTokens: number;
    minFortifyTokens: number;
  };
}

export interface GridResponse {
  ok: boolean;
  grid?: GridState;
  error?: string;
}

export interface GridActionResponse {
  ok: boolean;
  grid?: GridState;
  tileId?: string;
  action?: GridActionKind;
  txHash?: string;
  burnedAmount?: number;
  message?: string;
  error?: string;
}

/** Human-readable rule summary for the compliance panel. */
export const GRID_REWARD_COPY =
  "Holding C3 when the hour closes crowns the wallet Sector Commander on the Hall of Commanders, awards the Sector Commander badge on its rank card, and unlocks a shareable Sector Commander card. Quant Protocol access and every config, preset, and config preview are reserved for wallets holding 1,000,000+ $TRIPWIRE (Tier 13+) with Quant Protocol access — Sector Control rounds never grant either. Software utility only — no cash, no token, and no jackpot payout.";
