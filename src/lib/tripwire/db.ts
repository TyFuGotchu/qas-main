import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { EarnedBadge, PledgeView } from "./types";

interface PledgeRow {
  id: string;
  durationDays: number;
  status: string;
  startedAt: Date;
  endsAt: Date;
  startingBalance: string;
  brokenAt: Date | null;
  brokenReason: string | null;
  completedAt: Date | null;
  lastCheckedAt: Date | null;
}

export function toPledgeView(row: PledgeRow): PledgeView {
  return {
    id: row.id,
    durationDays: row.durationDays,
    status: row.status as PledgeView["status"],
    startedAt: row.startedAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    startingBalance: row.startingBalance,
    brokenAt: row.brokenAt ? row.brokenAt.toISOString() : null,
    brokenReason: row.brokenReason,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    lastCheckedAt: row.lastCheckedAt ? row.lastCheckedAt.toISOString() : null,
  };
}

export async function listPledges(wallet: string, take = 12): Promise<PledgeView[]> {
  const rows = await prisma.tripwirePledge.findMany({
    where: { wallet },
    orderBy: { startedAt: "desc" },
    take,
  });
  return rows.map(toPledgeView);
}

export async function getActivePledge(wallet: string): Promise<PledgeView | null> {
  const row = await prisma.tripwirePledge.findFirst({
    where: { wallet, status: "ACTIVE" },
    orderBy: { startedAt: "desc" },
  });
  return row ? toPledgeView(row) : null;
}

export async function createPledge(input: {
  wallet: string;
  durationDays: number;
  startingBalance: string;
  endsAt: Date;
}): Promise<PledgeView> {
  const row = await prisma.tripwirePledge.create({
    data: {
      wallet: input.wallet,
      durationDays: input.durationDays,
      startingBalance: input.startingBalance,
      endsAt: input.endsAt,
      status: "ACTIVE",
    },
  });
  return toPledgeView(row);
}

export async function updatePledge(
  id: string,
  data: {
    status?: "ACTIVE" | "COMPLETED" | "BROKEN";
    completedAt?: Date | null;
    brokenAt?: Date | null;
    brokenReason?: string | null;
    brokenTxHash?: string | null;
    lastCheckedAt?: Date | null;
  }
): Promise<PledgeView> {
  const row = await prisma.tripwirePledge.update({ where: { id }, data });
  return toPledgeView(row);
}

export async function listBadges(wallet: string): Promise<EarnedBadge[]> {
  const rows = await prisma.tripwireBadge.findMany({
    where: { wallet },
    orderBy: { awardedAt: "asc" },
  });
  return rows.map((row) => ({
    key: row.badge,
    earnedAt: row.awardedAt.toISOString(),
  }));
}

/** Returns true when the badge was newly awarded. */
export async function awardBadge(
  wallet: string,
  badge: string,
  metadata: Record<string, unknown> = {}
): Promise<boolean> {
  const existing = await prisma.tripwireBadge.findUnique({
    where: { wallet_badge: { wallet, badge } },
  });
  if (existing) return false;

  try {
    await prisma.tripwireBadge.create({
      data: { wallet, badge, metadata: metadata as Prisma.InputJsonValue },
    });
    return true;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return false;
    }
    throw error;
  }
}

export async function listBurnsRaw(wallet: string): Promise<string[]> {
  const rows = await prisma.tripwireBurn.findMany({
    where: { wallet },
    select: { amountRaw: true },
  });
  return rows.map((row) => row.amountRaw);
}

export async function findBurnByTx(txHash: string): Promise<{ id: string; amountRaw: string } | null> {
  const row = await prisma.tripwireBurn.findUnique({
    where: { txHash },
    select: { id: true, amountRaw: true },
  });
  return row ?? null;
}

export async function createBurn(input: {
  wallet: string;
  amountRaw: string;
  txHash: string;
  chainId: number;
}): Promise<void> {
  await prisma.tripwireBurn.create({
    data: {
      wallet: input.wallet,
      amountRaw: input.amountRaw,
      txHash: input.txHash,
      chainId: input.chainId,
    },
  });
}
