import { prisma } from "@/lib/prisma";

/** $5 promotional Premium credit per paid referred member */
export const REFERRAL_REWARD_CENTS = 500;

/** Hold before credit unlocks (refund window buffer) */
export const REFERRAL_HOLD_DAYS = 7;

/**
 * Minimum promotional credit to request a manual PayPal cash-out.
 * Keeps small rewards as in-app credit (safer; no routine tax ops).
 */
export const REFERRAL_PAYPAL_MIN_CENTS = 2500;

/** Soft cap: max unlocked rewards per referrer per calendar month */
export const REFERRAL_MAX_REWARDS_PER_MONTH = 20;

export const REFERRAL_COOKIE = "qs_ref";
export const REFERRAL_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://quicksilveralgo.com";

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getReferralShareUrl(code: string): string {
  const base = SITE_URL.replace(/\/$/, "");
  return `${base}/register?ref=${encodeURIComponent(code)}`;
}

export function generateReferralCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export async function ensureUserReferralCode(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { referralCode: true },
  });
  if (user?.referralCode) return user.referralCode;

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateReferralCode();
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { referralCode: code },
        select: { referralCode: true },
      });
      if (updated.referralCode) return updated.referralCode;
    } catch {
      // unique collision — retry
    }
  }
  throw new Error("Could not allocate referral code");
}

export async function resolveReferrerIdByCode(
  code: string | null | undefined
): Promise<string | null> {
  if (!code || typeof code !== "string") return null;
  const normalized = code.trim().toUpperCase();
  if (normalized.length < 4 || normalized.length > 16) return null;

  const referrer = await prisma.user.findFirst({
    where: { referralCode: { equals: normalized, mode: "insensitive" } },
    select: { id: true },
  });
  return referrer?.id ?? null;
}

/**
 * Unlock pending rewards past hold date into referralCreditCents.
 */
export async function unlockMaturedRewards(userId: string): Promise<number> {
  const now = new Date();
  const matured = await prisma.referralReward.findMany({
    where: {
      referrerId: userId,
      status: "pending",
      availableAt: { lte: now },
    },
  });

  let unlockedCents = 0;
  for (const reward of matured) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.referralReward.updateMany({
        where: { id: reward.id, status: "pending" },
        data: { status: "available", unlockedAt: now },
      });
      if (updated.count === 0) return;
      await tx.user.update({
        where: { id: userId },
        data: { referralCreditCents: { increment: reward.amountCents } },
      });
      unlockedCents += reward.amountCents;
    });
  }
  return unlockedCents;
}

/**
 * Site referrals are off. Whop's affiliate program is the only new commission.
 * This does not create a reward and does not write referral rows.
 */
export async function awardReferralOnPaidPremium(params: {
  paidUserId: string;
}): Promise<{ awarded: boolean; reason: string }> {
  void params;
  return { awarded: false, reason: "program_off" };
}

export async function requestPaypalPayout(params: {
  userId: string;
  paypalEmail: string;
  amountCents?: number;
}): Promise<{ ok: boolean; error?: string; requestId?: string }> {
  await unlockMaturedRewards(params.userId);

  const email = params.paypalEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Valid PayPal email required" };
  }

  const user = await prisma.user.findUnique({
    where: { id: params.userId },
    select: { id: true, referralCreditCents: true },
  });
  if (!user) return { ok: false, error: "User not found" };

  if (user.referralCreditCents < REFERRAL_PAYPAL_MIN_CENTS) {
    return {
      ok: false,
      error: `PayPal cash-out requires at least ${formatCents(REFERRAL_PAYPAL_MIN_CENTS)} in promotional credit. The balance stays on your account until then.`,
    };
  }

  const pending = await prisma.referralPayoutRequest.findFirst({
    where: { userId: user.id, status: "pending" },
  });
  if (pending) {
    return {
      ok: false,
      error: "You already have a pending PayPal request. Wait for admin processing.",
    };
  }

  const amount = Math.min(
    params.amountCents ?? user.referralCreditCents,
    user.referralCreditCents
  );
  if (amount < REFERRAL_PAYPAL_MIN_CENTS) {
    return {
      ok: false,
      error: `Minimum cash-out is ${formatCents(REFERRAL_PAYPAL_MIN_CENTS)}`,
    };
  }

  const request = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        referralCreditCents: { decrement: amount },
        paypalEmail: email,
      },
    });
    return tx.referralPayoutRequest.create({
      data: {
        userId: user.id,
        amountCents: amount,
        paypalEmail: email,
        status: "pending",
      },
    });
  });

  return { ok: true, requestId: request.id };
}
