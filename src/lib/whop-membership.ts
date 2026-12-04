import { prisma } from "@/lib/prisma";
import { awardReferralOnPaidPremium } from "@/lib/referrals";
import { triggerOnboardingSequence } from "@/lib/email/onboarding-sequence";
import { isPremiumSubscription } from "@/lib/tiers";
import { ACCOUNT_TIERS, type SubscriptionTier } from "@/types";

const API_BASE = "https://api.whop.com/api/v1";
const CACHE_TTL_MS = 60_000;
const PAGE_SIZE = 100;
const MAX_PAGES = 5;

/** Quant Protocol, and Quant + mentorship. Both grant Premium. */
export const DEFAULT_QUANT_PRODUCT_IDS = [
  "prod_q3bZqUGdgCgcD",
  "prod_W5EMn2fOaepfZ",
] as const;

const PREMIUM_ACCOUNT_TIER = ACCOUNT_TIERS.PREMIUM_QUANT;
const FREE_ACCOUNT_TIER = ACCOUNT_TIERS.FREE;
const PAID_SUBSCRIPTION_TIERS = new Set<SubscriptionTier>(["TIER_1", "TIER_2"]);

export type WhopSyncSource =
  | "cache"
  | "whop"
  | "admin"
  | "lifetime"
  | "missing_key"
  | "api_error"
  | "missing_user";

export interface WhopSyncResult {
  changed: boolean;
  premium: boolean;
  source: WhopSyncSource;
}

interface WhopMember {
  id?: string;
  email?: string | null;
  user?: { id?: string; email?: string | null } | null;
}

interface WhopMembership {
  status?: string | null;
  cancel_at_period_end?: boolean | null;
  expires_at?: string | null;
  current_period_end?: string | null;
  product_id?: string | null;
  product?: { id?: string | null; title?: string | null } | null;
  user_id?: string | null;
  member_id?: string | null;
}

interface WhopPage<T> {
  data?: T[];
  page_info?: {
    end_cursor?: string | null;
    has_next_page?: boolean;
  };
}

type CacheEntry =
  | { kind: "ok"; expiresAt: number; premium: boolean }
  | { kind: "error"; expiresAt: number; premium: boolean };

const membershipCache = new Map<string, CacheEntry>();
let missingKeyLogged = false;

export class WhopRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function apiKey(): string | null {
  const key = process.env.WHOP_API_KEY?.trim();
  return key ? key : null;
}

/**
 * Comma-separated `prod_` ids. When unset, Quant Protocol and
 * Quant + mentorship both grant Premium.
 */
export function quantProductIds(): string[] {
  const configured = (process.env.WHOP_QUANT_PRODUCT_IDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return configured.length > 0 ? configured : [...DEFAULT_QUANT_PRODUCT_IDS];
}

function isQuantProduct(membership: WhopMembership): boolean {
  const productId = membership.product_id ?? membership.product?.id ?? "";
  return quantProductIds().includes(productId);
}

function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Quant Protocol product ids grant Premium while access is still open.
 * `cancel_at_period_end` keeps Premium through the renewal or expiration date.
 * A one-time plan (the 12-month purchase) stays Premium until `expires_at`
 * when its status is active or completed, including when that flag is set.
 * past_due, canceled, and expired do not grant Premium.
 */
export function membershipGrantsPremium(
  membership: WhopMembership,
  now = Date.now()
): boolean {
  if (!isQuantProduct(membership)) return false;
  const status = (membership.status ?? "").toLowerCase();
  if (status !== "active" && status !== "trialing" && status !== "completed") {
    return false;
  }

  const expiresAt = parseTime(membership.expires_at);
  if (expiresAt != null) return expiresAt > now;

  if (membership.cancel_at_period_end === true) {
    const periodEnd = parseTime(membership.current_period_end);
    if (periodEnd == null) return true;
    return periodEnd > now;
  }

  return true;
}

export function isLifetimeAccount(
  subscriptionTier: SubscriptionTier,
  accountTier: string
): boolean {
  return (
    subscriptionTier === "LIFETIME" ||
    accountTier === ACCOUNT_TIERS.LIFETIME_ALPHA
  );
}

/**
 * Whop may upgrade a free account and may downgrade TIER_1 / TIER_2.
 * LIFETIME and admin rows are never written.
 */
export function resolveWhopTierUpdate(params: {
  subscriptionTier: SubscriptionTier;
  accountTier: string;
  isAdmin: boolean;
  grants: boolean;
}): {
  sticky: "admin" | "lifetime" | null;
  subscriptionTier: SubscriptionTier;
  accountTier: string;
  premium: boolean;
} {
  if (params.isAdmin) {
    return {
      sticky: "admin",
      subscriptionTier: params.subscriptionTier,
      accountTier: params.accountTier,
      premium: isPremiumSubscription(params.subscriptionTier),
    };
  }

  if (isLifetimeAccount(params.subscriptionTier, params.accountTier)) {
    return {
      sticky: "lifetime",
      subscriptionTier: params.subscriptionTier,
      accountTier: params.accountTier,
      premium: true,
    };
  }

  if (params.grants) {
    return {
      sticky: null,
      subscriptionTier: "TIER_2",
      accountTier: PREMIUM_ACCOUNT_TIER,
      premium: true,
    };
  }

  if (PAID_SUBSCRIPTION_TIERS.has(params.subscriptionTier)) {
    return {
      sticky: null,
      subscriptionTier: "FREE",
      accountTier: FREE_ACCOUNT_TIER,
      premium: false,
    };
  }

  return {
    sticky: null,
    subscriptionTier: params.subscriptionTier,
    accountTier: params.accountTier,
    premium: isPremiumSubscription(params.subscriptionTier),
  };
}

async function whopGet<T>(pathAndQuery: string): Promise<T> {
  const key = apiKey();
  if (!key) throw new Error("WHOP_API_KEY is not set");

  const response = await fetch(`${API_BASE}${pathAndQuery}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    const path = pathAndQuery.split("?")[0];
    throw new WhopRequestError(
      response.status,
      `Whop ${response.status} on ${path}: ${body.slice(0, 180)}`
    );
  }

  return (await response.json()) as T;
}

async function listPages<T>(path: string, params: URLSearchParams): Promise<T[]> {
  const rows: T[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const query = new URLSearchParams(params);
    query.set("first", String(PAGE_SIZE));
    if (after) query.set("after", after);
    const payload = await whopGet<WhopPage<T>>(`${path}?${query.toString()}`);
    rows.push(...(payload.data ?? []));
    if (!payload.page_info?.has_next_page || !payload.page_info.end_cursor) {
      break;
    }
    after = payload.page_info.end_cursor;
  }

  return rows;
}

/**
 * Empty search is trusted only when this key can actually see member emails.
 * A key without member:email:read returns no email match and must not demote anyone.
 */
async function emailSearchIsAuthoritative(): Promise<boolean> {
  const probe = await whopGet<WhopPage<WhopMember>>("/members?first=1");
  const sample = probe.data ?? [];
  if (sample.length === 0) return true;
  return sample.some((member) => memberEmail(member).length > 0);
}

function memberEmail(member: WhopMember): string {
  return (member.email ?? member.user?.email ?? "").trim().toLowerCase();
}

async function findMembersByEmail(email: string): Promise<WhopMember[]> {
  const params = new URLSearchParams();
  params.set("query", email);
  const rows = await listPages<WhopMember>("/members", params);

  if (rows.length > 0 && rows.every((row) => !memberEmail(row))) {
    throw new Error(
      "Whop member emails are hidden. WHOP_API_KEY needs member:email:read."
    );
  }

  const matches = rows.filter((row) => memberEmail(row) === email);
  if (matches.length > 0) return matches;
  if (rows.length > 0) return [];

  const authoritative = await emailSearchIsAuthoritative();
  if (!authoritative) {
    throw new Error(
      "Whop email search is not available. WHOP_API_KEY needs member:basic:read and member:email:read."
    );
  }
  return [];
}

async function listMemberships(member: WhopMember): Promise<WhopMembership[]> {
  const whopUserId = member.user?.id?.trim();
  const memberId = member.id?.trim();
  const params = new URLSearchParams();
  if (whopUserId) params.set("user_id", whopUserId);
  else if (memberId) params.set("member_id", memberId);
  else return [];
  return listPages<WhopMembership>("/memberships", params);
}

async function memberHasQuantAccess(email: string): Promise<boolean> {
  const members = await findMembersByEmail(email);
  if (members.length === 0) return false;

  for (const member of members) {
    const memberships = await listMemberships(member);
    if (memberships.some((membership) => membershipGrantsPremium(membership))) {
      return true;
    }
  }
  return false;
}

function readCached(userId: string): CacheEntry | null {
  const entry = membershipCache.get(userId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    membershipCache.delete(userId);
    return null;
  }
  return entry;
}

function remember(userId: string, entry: CacheEntry): void {
  membershipCache.set(userId, entry);
}

export function bustWhopMembershipCache(userId: string): void {
  membershipCache.delete(userId);
}

/**
 * Set this user's tier from Whop. One user only.
 * Does not write Stripe columns, passwordHash, or any other account.
 * Admins and LIFETIME accounts are left unchanged. An API failure keeps the stored tier.
 * Only TIER_1 and TIER_2 are downgraded when Quant access has ended.
 */
export async function syncUserPremiumFromWhop(
  userId: string,
  options?: { force?: boolean }
): Promise<WhopSyncResult> {
  if (options?.force) bustWhopMembershipCache(userId);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      isAdmin: true,
      subscriptionTier: true,
      accountTier: true,
    },
  });

  if (!user) {
    return { changed: false, premium: false, source: "missing_user" };
  }

  const storedPremium = isPremiumSubscription(user.subscriptionTier);
  if (user.isAdmin) {
    return { changed: false, premium: storedPremium, source: "admin" };
  }
  if (isLifetimeAccount(user.subscriptionTier, user.accountTier)) {
    return { changed: false, premium: true, source: "lifetime" };
  }

  if (!options?.force) {
    const cached = readCached(user.id);
    if (cached?.kind === "ok") {
      return { changed: false, premium: cached.premium, source: "cache" };
    }
    if (cached?.kind === "error") {
      return { changed: false, premium: storedPremium, source: "api_error" };
    }
  }

  if (!apiKey()) {
    if (!missingKeyLogged) {
      missingKeyLogged = true;
      console.error("[whop] WHOP_API_KEY is not set; leaving stored tier unchanged");
    }
    return { changed: false, premium: storedPremium, source: "missing_key" };
  }

  let grants = false;
  try {
    grants = await memberHasQuantAccess(user.email.trim().toLowerCase());
  } catch (error) {
    console.error("[whop] membership lookup failed", error);
    remember(user.id, {
      kind: "error",
      expiresAt: Date.now() + CACHE_TTL_MS,
      premium: storedPremium,
    });
    return { changed: false, premium: storedPremium, source: "api_error" };
  }

  const resolved = resolveWhopTierUpdate({
    subscriptionTier: user.subscriptionTier,
    accountTier: user.accountTier,
    isAdmin: false,
    grants,
  });
  const changed =
    user.subscriptionTier !== resolved.subscriptionTier ||
    user.accountTier !== resolved.accountTier;

  if (changed) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        subscriptionTier: resolved.subscriptionTier,
        accountTier: resolved.accountTier,
      },
    });
    console.info(
      `[whop] user=${user.id} tier ${user.subscriptionTier} -> ${resolved.subscriptionTier}`
    );
  }

  if (grants) {
    try {
      const award = await awardReferralOnPaidPremium({ paidUserId: user.id });
      if (award.awarded) {
        console.info(`[whop] referral awarded user=${user.id}`);
      }
    } catch (error) {
      console.error("[whop] referral award failed", error);
    }

    if (!storedPremium) {
      void triggerOnboardingSequence({
        userId: user.id,
        email: user.email,
        name: user.name,
        accountTier: PREMIUM_ACCOUNT_TIER,
      }).catch((error) => {
        console.error("[whop] onboarding email failed", error);
      });
    }
  }

  remember(user.id, {
    kind: "ok",
    expiresAt: Date.now() + CACHE_TTL_MS,
    premium: resolved.premium,
  });

  return { changed, premium: resolved.premium, source: "whop" };
}

export async function applyWhopMembershipForEmail(
  email: string
): Promise<"matched" | "no_user" | "error"> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) return "no_user";

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalized, mode: "insensitive" } },
    select: { id: true },
  });
  if (!user) return "no_user";

  const result = await syncUserPremiumFromWhop(user.id, { force: true });
  if (result.source === "api_error" || result.source === "missing_key") {
    return "error";
  }
  return "matched";
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export interface WhopMembershipEventRef {
  email: string | null;
  memberId: string | null;
  whopUserId: string | null;
}

export function readMembershipEventRef(data: unknown): WhopMembershipEventRef {
  const record = asRecord(data);
  const user = asRecord(record?.user);
  const member = asRecord(record?.member);
  const memberUser = asRecord(member?.user);
  return {
    email:
      readString(record?.email) ??
      readString(user?.email) ??
      readString(memberUser?.email) ??
      readString(member?.email),
    memberId: readString(record?.member_id) ?? readString(member?.id),
    whopUserId: readString(record?.user_id) ?? readString(user?.id),
  };
}

/** Resolve the buyer email for a membership webhook. Throws if Whop cannot be read. */
export async function resolveWhopMemberEmail(
  ref: WhopMembershipEventRef
): Promise<string | null> {
  if (ref.email) return ref.email;

  if (ref.memberId) {
    try {
      const member = await whopGet<WhopMember>(
        `/members/${encodeURIComponent(ref.memberId)}`
      );
      const email = readString(member.email) ?? readString(member.user?.email);
      if (email) return email;
    } catch (error) {
      if (!(error instanceof WhopRequestError) || error.status !== 404) throw error;
    }
  }

  if (ref.whopUserId) {
    const params = new URLSearchParams();
    params.set("user_ids", ref.whopUserId);
    params.set("first", "5");
    const page = await whopGet<WhopPage<WhopMember>>(
      `/members?${params.toString()}`
    );
    for (const member of page.data ?? []) {
      const email = readString(member.email);
      if (email) return email;
    }
  }

  return null;
}
