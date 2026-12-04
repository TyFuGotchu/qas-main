import { prisma } from "@/lib/prisma";
import { awardReferralOnPaidPremium } from "@/lib/referrals";
import { triggerOnboardingSequence } from "@/lib/email/onboarding-sequence";
import { isPremiumSubscription } from "@/lib/tiers";
import type { SubscriptionTier } from "@/types";

const API_BASE = "https://api.whop.com/api/v1";
const CACHE_TTL_MS = 60_000;
const PAGE_SIZE = 100;
const MAX_PAGES = 5;
const QUANT_TITLE = "quant protocol";

const PREMIUM_ACCOUNT_TIER = "Premium Quant";
const FREE_ACCOUNT_TIER = "Free";

export type WhopSyncSource =
  | "cache"
  | "whop"
  | "admin"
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

/** Comma-separated `prod_` ids. Empty means match a product title containing "Quant Protocol". */
export function quantProductIds(): string[] {
  return (process.env.WHOP_QUANT_PRODUCT_IDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

function isQuantProduct(membership: WhopMembership): boolean {
  const productId = membership.product_id ?? membership.product?.id ?? "";
  const configured = quantProductIds();
  if (configured.length > 0) return configured.includes(productId);

  const title = membership.product?.title ?? "";
  return title.toLowerCase().includes(QUANT_TITLE);
}

/**
 * Active or trialing Quant access grants Premium.
 * A completed one-time purchase (the 12-month plan) grants Premium until `expires_at`.
 * `cancel_at_period_end` on a recurring membership revokes Premium immediately.
 * past_due, canceled, and expired do not grant Premium.
 */
export function membershipGrantsPremium(membership: WhopMembership): boolean {
  if (!isQuantProduct(membership)) return false;
  const status = (membership.status ?? "").toLowerCase();
  if (status === "active" || status === "trialing") {
    return membership.cancel_at_period_end !== true;
  }
  if (status === "completed") {
    if (!membership.expires_at) return true;
    const expiresAt = Date.parse(membership.expires_at);
    return Number.isFinite(expiresAt) && expiresAt > Date.now();
  }
  return false;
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
 * Admins are left unchanged. An API failure keeps the stored tier.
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

  const nextTier: SubscriptionTier = grants ? "TIER_2" : "FREE";
  const nextAccountTier = grants ? PREMIUM_ACCOUNT_TIER : FREE_ACCOUNT_TIER;
  const changed =
    user.subscriptionTier !== nextTier || user.accountTier !== nextAccountTier;

  if (changed) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        subscriptionTier: nextTier,
        accountTier: nextAccountTier,
      },
    });
    console.info(
      `[whop] user=${user.id} tier ${user.subscriptionTier} -> ${nextTier}`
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
    premium: grants,
  });

  return { changed, premium: grants, source: "whop" };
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
  return {
    email:
      readString(record?.email) ??
      readString(user?.email) ??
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
