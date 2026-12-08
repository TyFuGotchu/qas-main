import { formatUnits } from "viem";
import { prisma } from "@/lib/prisma";
import { TRIPWIRE_BURN_ADDRESS, TRIPWIRE_TOKEN_ADDRESS, tierForBalance } from "./config";
import {
  COMMANDER_LIMIT,
  CORE_TILE_ID,
  GRID_BURN_CAP_TOKENS,
  GRID_FEED_LIMIT,
  GRID_TILE_IDS,
  MAX_ACTIONS_PER_WALLET_PER_ROUND,
  MINE_COST_TOKENS,
  MINE_MIN_TIER_RANK,
  MINE_SURCHARGE_TOKENS,
  MIN_FORTIFY_TOKENS,
  SHIELD_CAP_TOKENS,
  SHIELD_DECAY_FACTOR,
  baseCaptureCost,
  captureCostAgainst,
  effectiveShieldFor,
  isInnerRing,
  nextCaptureCost,
  ringForTile,
  roundBounds,
  roundNumberFor,
  secondsRemaining,
  shieldAfterFortify,
  shieldMultiplierForRank,
  type GridActionKind,
  type GridActionView,
  type GridCommanderRow,
  type GridRing,
  type GridState,
  type GridTileState,
  type GridTileView,
} from "./grid";
import { readTokenBalance, readTokenDecimals, verifyBurnTransaction } from "./rpc";

interface TileRow {
  tileId: string;
  ring: string;
  ownerWallet: string | null;
  ownerTierRank: number;
  shieldAmount: number;
  effectiveShield: number;
  mined: boolean;
  capturedAt: Date | null;
  updatedAt: Date;
}

function toTileState(row: TileRow): GridTileState {
  return {
    tileId: row.tileId,
    ring: row.ring as GridRing,
    ownerWallet: row.ownerWallet,
    ownerTierRank: row.ownerTierRank,
    shieldAmount: Number(row.shieldAmount) || 0,
    effectiveShield: Number(row.effectiveShield) || 0,
    mined: row.mined,
    capturedAt: row.capturedAt ? row.capturedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toTileView(tile: GridTileState): GridTileView {
  return {
    ...tile,
    shieldMultiplier: shieldMultiplierForRank(tile.ownerTierRank),
    nextCaptureCost: nextCaptureCost(tile),
    fortifyMinCost: MIN_FORTIFY_TOKENS,
    shieldCap: SHIELD_CAP_TOKENS,
  };
}

/** Creates the 25 tiles if they are missing. Safe to call on every request. */
async function seedTiles(): Promise<void> {
  const existing = await prisma.tripwireGridTile.count();
  if (existing >= GRID_TILE_IDS.length) return;

  await prisma.tripwireGridTile.createMany({
    data: GRID_TILE_IDS.map((tileId) => ({ tileId, ring: ringForTile(tileId) })),
    skipDuplicates: true,
  });
}

/** Settles the C3 Core holder. Returns true when this call was the settling one. */
async function settleRound(roundNumber: number): Promise<void> {
  const core = await prisma.tripwireGridTile.findUnique({ where: { tileId: CORE_TILE_ID } });

  await prisma.tripwireGridRound.updateMany({
    where: { roundNumber, settled: false },
    data: {
      settled: true,
      winnerWallet: core?.ownerWallet ?? null,
      winnerTile: CORE_TILE_ID,
    },
  });
}

/** Halves every active shield and clears mines when a new hour opens. */
async function decayTiles(): Promise<void> {
  const tiles = await prisma.tripwireGridTile.findMany({
    select: {
      tileId: true,
      ownerWallet: true,
      ownerTierRank: true,
      shieldAmount: true,
      mined: true,
    },
  });

  for (const tile of tiles) {
    if (Number(tile.shieldAmount) <= 0 && !tile.mined) continue;

    const shieldAmount = Math.round(Number(tile.shieldAmount) * SHIELD_DECAY_FACTOR * 100) / 100;
    await prisma.tripwireGridTile.update({
      where: { tileId: tile.tileId },
      data: {
        shieldAmount,
        effectiveShield: tile.ownerWallet
          ? effectiveShieldFor(shieldAmount, tile.ownerTierRank)
          : 0,
        mined: false,
      },
    });
  }
}

async function ensureRound(roundNumber: number): Promise<void> {
  const { startedAt, endsAt } = roundBounds(roundNumber);
  await prisma.tripwireGridRound.upsert({
    where: { roundNumber },
    create: { roundNumber, startedAt, endsAt },
    update: {},
  });
}

/**
 * Brings the grid up to date: seeds tiles, settles the round that just closed,
 * decays shields, and creates the current hour's round. Returns the live round.
 */
export async function ensureGridReady(now: Date = new Date()): Promise<number> {
  await seedTiles();

  const roundNumber = roundNumberFor(now);
  const staleRounds = await prisma.tripwireGridRound.findMany({
    where: { roundNumber: { lt: roundNumber }, settled: false },
    select: { roundNumber: true },
  });

  if (staleRounds.length > 0) {
    for (const stale of staleRounds) {
      await settleRound(stale.roundNumber);
    }
    await decayTiles();
  }

  await ensureRound(roundNumber);
  return roundNumber;
}

async function loadTiles(): Promise<GridTileState[]> {
  const rows = await prisma.tripwireGridTile.findMany();
  const byId = new Map(rows.map((row) => [row.tileId, toTileState(row)]));
  return GRID_TILE_IDS.map((tileId) => byId.get(tileId)).filter(
    (tile): tile is GridTileState => Boolean(tile)
  );
}

async function totalBurned(): Promise<number> {
  const aggregate = await prisma.tripwireGridAction.aggregate({
    _sum: { burnedAmount: true },
  });
  return Number(aggregate._sum.burnedAmount ?? 0) || 0;
}

async function loadCommanders(): Promise<GridCommanderRow[]> {
  const [settledRounds, burnTotals] = await Promise.all([
    prisma.tripwireGridRound.findMany({
      where: { settled: true, winnerWallet: { not: null } },
      select: { winnerWallet: true },
    }),
    prisma.tripwireGridAction.groupBy({
      by: ["wallet"],
      _sum: { burnedAmount: true },
    }),
  ]);

  const rows = new Map<string, GridCommanderRow>();
  const ensure = (wallet: string): GridCommanderRow => {
    const found = rows.get(wallet);
    if (found) return found;
    const created: GridCommanderRow = { wallet, coreWins: 0, totalBurned: 0 };
    rows.set(wallet, created);
    return created;
  };

  for (const round of settledRounds) {
    if (!round.winnerWallet) continue;
    ensure(round.winnerWallet).coreWins += 1;
  }

  for (const group of burnTotals) {
    ensure(group.wallet).totalBurned = Number(group._sum.burnedAmount ?? 0) || 0;
  }

  return Array.from(rows.values())
    .sort((a, b) => b.coreWins - a.coreWins || b.totalBurned - a.totalBurned)
    .slice(0, COMMANDER_LIMIT);
}

export async function readGridState(wallet?: string): Promise<GridState> {
  const roundNumber = await ensureGridReady();
  const { endsAt } = roundBounds(roundNumber);

  const [tiles, round, actions, commanders, burnedAllTime] = await Promise.all([
    loadTiles(),
    prisma.tripwireGridRound.findUnique({ where: { roundNumber } }),
    prisma.tripwireGridAction.findMany({
      orderBy: { createdAt: "desc" },
      take: GRID_FEED_LIMIT,
    }),
    loadCommanders(),
    totalBurned(),
  ]);

  const views = tiles.map(toTileView);
  const core = views.find((tile) => tile.tileId === CORE_TILE_ID) ?? views[0];

  let walletView: GridState["wallet"] = null;
  if (wallet) {
    const owned = views.filter((tile) => tile.ownerWallet === wallet);
    const ownsInnerRing = owned.some((tile) => isInnerRing(tile.tileId));
    const actionsUsed = await prisma.tripwireGridAction.count({
      where: { wallet, roundNumber },
    });
    const { rank } = tierForBalance(await readWalletTokens(wallet));

    walletView = {
      address: wallet,
      tierRank: rank,
      shieldMultiplier: shieldMultiplierForRank(rank),
      actionsUsed,
      actionsRemaining: Math.max(0, MAX_ACTIONS_PER_WALLET_PER_ROUND - actionsUsed),
      ownedTileIds: owned.map((tile) => tile.tileId),
      ownsInnerRing,
      canAttackCore: ownsInnerRing,
    };
  }

  const feed: GridActionView[] = actions.map((action) => ({
    id: action.id,
    txHash: action.txHash,
    wallet: action.wallet,
    tileId: action.tileId,
    action: action.action as GridActionKind,
    burnedAmount: Number(action.burnedAmount) || 0,
    roundNumber: action.roundNumber,
    createdAt: action.createdAt.toISOString(),
  }));

  const burnCapRemaining = Math.max(0, GRID_BURN_CAP_TOKENS - burnedAllTime);

  return {
    round: {
      roundNumber,
      startedAt: (round?.startedAt ?? roundBounds(roundNumber).startedAt).toISOString(),
      endsAt: (round?.endsAt ?? endsAt).toISOString(),
      secondsRemaining: secondsRemaining(round?.endsAt ?? endsAt),
      settled: Boolean(round?.settled),
      winnerWallet: round?.winnerWallet ?? null,
      winnerTile: round?.winnerTile ?? CORE_TILE_ID,
      totalBurnedInRound: Number(round?.totalBurnedInRound ?? 0) || 0,
    },
    tiles: views,
    core,
    actions: feed,
    commanders,
    wallet: walletView,
    totalBurnedAllTime: burnedAllTime,
    totalBurnedInRound: Number(round?.totalBurnedInRound ?? 0) || 0,
    burnCapTokens: GRID_BURN_CAP_TOKENS,
    burnCapRemaining,
    burnCapReached: burnCapRemaining <= 0,
    rules: {
      maxActionsPerRound: MAX_ACTIONS_PER_WALLET_PER_ROUND,
      shieldCapTokens: SHIELD_CAP_TOKENS,
      mineSurchargeTokens: MINE_SURCHARGE_TOKENS,
      minFortifyTokens: MIN_FORTIFY_TOKENS,
    },
  };
}

async function readWalletTokens(wallet: string): Promise<number> {
  try {
    const [raw, decimals] = await Promise.all([
      readTokenBalance(TRIPWIRE_TOKEN_ADDRESS, wallet as `0x${string}`),
      readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS),
    ]);
    if (raw === null) return 0;
    return Number(formatUnits(raw, decimals));
  } catch {
    return 0;
  }
}

export interface GridActionInput {
  wallet: `0x${string}`;
  txHash: `0x${string}`;
  tileId: string;
  action: GridActionKind;
}

export type GridActionResult =
  | { ok: true; grid: GridState; burnedAmount: number }
  | { ok: false; error: string; status: number };

function fail(error: string, status = 400): GridActionResult {
  return { ok: false, error, status };
}

/** Verifies the burn on Base and applies the move. All guardrails run here. */
export async function submitGridAction(input: GridActionInput): Promise<GridActionResult> {
  if (!GRID_TILE_IDS.includes(input.tileId)) {
    return fail("Choose a tile between A1 and E5.");
  }

  const now = new Date();
  const roundNumber = await ensureGridReady(now);

  const duplicate = await prisma.tripwireGridAction.findUnique({
    where: { txHash: input.txHash },
    select: { id: true },
  });
  if (duplicate) {
    return fail("That transaction has already been used on the grid.", 409);
  }

  const [burnedAllTime, actionsUsed, tileRow] = await Promise.all([
    totalBurned(),
    prisma.tripwireGridAction.count({ where: { wallet: input.wallet, roundNumber } }),
    prisma.tripwireGridTile.findUnique({ where: { tileId: input.tileId } }),
  ]);

  if (burnedAllTime >= GRID_BURN_CAP_TOKENS) {
    return fail(
      "The 50,000,000 $TRIPWIRE grid burn cap is reached. Territory stays viewable, but new burns are paused.",
      409
    );
  }

  if (actionsUsed >= MAX_ACTIONS_PER_WALLET_PER_ROUND) {
    return fail(
      `You have used all ${MAX_ACTIONS_PER_WALLET_PER_ROUND} moves this round. The next round opens at the top of the hour.`,
      429
    );
  }

  if (!tileRow) {
    return fail("That tile is not on the board.", 404);
  }

  const tile = toTileState(tileRow);
  const balanceTokens = await readWalletTokens(input.wallet);
  const tierRank = tierForBalance(balanceTokens).rank;

  let requiredBurn: number;
  if (input.action === "capture") {
    if (tile.ownerWallet === input.wallet) {
      return fail("You already hold that tile. Fortify it instead.");
    }
    if (tile.tileId === CORE_TILE_ID) {
      const inner = await prisma.tripwireGridTile.count({
        where: { ownerWallet: input.wallet, ring: "inner" },
      });
      if (inner < 1) {
        return fail("The Core can only be taken from an Inner Ring foothold. Hold a B/C/D-2..4 tile first.");
      }
    }
    requiredBurn = tile.ownerWallet ? captureCostAgainst(tile) : baseCaptureCost(tile.tileId);
  } else if (input.action === "fortify") {
    if (tile.ownerWallet !== input.wallet) {
      return fail("You can only fortify a tile you own.");
    }
    if (tile.shieldAmount >= SHIELD_CAP_TOKENS) {
      return fail(`That tile is already at the ${SHIELD_CAP_TOKENS.toLocaleString("en-US")} shield cap.`);
    }
    requiredBurn = MIN_FORTIFY_TOKENS;
  } else {
    if (tile.ownerWallet !== input.wallet) {
      return fail("You can only arm a mine on a tile you own.");
    }
    if (tierRank < MINE_MIN_TIER_RANK) {
      return fail("Tripwire Mines unlock at Tier 13, Quant Sentinel (1,000,000 $TRIPWIRE).");
    }
    if (tile.mined) {
      return fail("That tile already has a mine armed.");
    }
    requiredBurn = MINE_COST_TOKENS;
  }

  let burnedTokens: number;
  try {
    const decimals = await readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS);
    const verification = await verifyBurnTransaction({
      txHash: input.txHash,
      wallet: input.wallet,
      token: TRIPWIRE_TOKEN_ADDRESS,
      burn: TRIPWIRE_BURN_ADDRESS,
    });

    if (!verification.ok || !verification.amountRaw) {
      return fail(verification.error ?? "That burn could not be verified on Base.");
    }

    burnedTokens = Number(formatUnits(BigInt(verification.amountRaw), decimals));
  } catch (error) {
    console.error("[tripwire grid action] verification failed:", error);
    return fail("Base RPC is unreachable. Try again in a moment.", 503);
  }

  if (!Number.isFinite(burnedTokens) || burnedTokens < requiredBurn) {
    return fail(
      `That burn is below the ${Math.round(requiredBurn).toLocaleString("en-US")} $TRIPWIRE required for this move.`
    );
  }

  const shieldAmount =
    input.action === "capture"
      ? Math.min(SHIELD_CAP_TOKENS, burnedTokens)
      : shieldAfterFortify(tile.shieldAmount, burnedTokens);

  const tileData = {
    ownerWallet: input.wallet,
    ownerTierRank: input.action === "capture" ? tierRank : tile.ownerTierRank,
    shieldAmount,
    effectiveShield: effectiveShieldFor(shieldAmount, input.action === "capture" ? tierRank : tile.ownerTierRank),
    mined: input.action === "mine" ? true : input.action === "capture" ? false : tile.mined,
    ...(input.action === "capture" ? { capturedAt: now } : {}),
  };

  try {
    await prisma.$transaction([
      prisma.tripwireGridAction.create({
        data: {
          txHash: input.txHash,
          wallet: input.wallet,
          tileId: input.tileId,
          action: input.action,
          burnedAmount: burnedTokens,
          roundNumber,
        },
      }),
      prisma.tripwireGridTile.update({ where: { tileId: input.tileId }, data: tileData }),
      prisma.tripwireGridRound.update({
        where: { roundNumber },
        data: { totalBurnedInRound: { increment: burnedTokens } },
      }),
    ]);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return fail("That transaction has already been used on the grid.", 409);
    }
    console.error("[tripwire grid action] write failed:", error);
    return fail("Could not record the move.", 500);
  }

  return { ok: true, grid: await readGridState(input.wallet), burnedAmount: burnedTokens };
}

/** Rounds a wallet has won at C3. Used for the Sector Commander chip on the rank card. */
export async function countSectorWins(wallet: string): Promise<number> {
  try {
    return await prisma.tripwireGridRound.count({
      where: { settled: true, winnerWallet: wallet },
    });
  } catch {
    return 0;
  }
}
