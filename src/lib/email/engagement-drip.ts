import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/resend";
import {
  ACCESS_CHECKOUT_URL,
  PREMIUM_PRICE,
} from "@/lib/pricing-constants";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://quicksilveralgo.com";

const CHECKOUT = ACCESS_CHECKOUT_URL;
const BOT_URL = `${SITE_URL}/tradelocker-trading-bot`;

const DRIP_STEPS = [
  {
    step: 1,
    daysAfterSignup: 0,
    subject: "Quicksilver Quant Protocol — TradeLocker bot",
    buildHtml: () =>
      dripShell(`
        <h1 style="color:#00e5ff;font-size:20px;">Automated trading bot for TradeLocker</h1>
        <p style="color:#94a3b8;line-height:1.6;">Quicksilver Quant Protocol runs on TradeLocker. Full access is ${PREMIUM_PRICE} per month. More bots are included for the same subscribers as they are released.</p>
        <p style="margin:24px 0;"><a href="${CHECKOUT}" style="background:#00e5ff;color:#020617;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">Start for ${PREMIUM_PRICE}</a></p>
        <p style="color:#64748b;font-size:12px;"><a href="${BOT_URL}" style="color:#00e5ff;">See the bot</a></p>
      `),
  },
  {
    step: 2,
    daysAfterSignup: 1,
    subject: "The TradeLocker bot is $199 per month",
    buildHtml: () =>
      dripShell(`
        <h1 style="color:#00e5ff;font-size:20px;">One price. Full access.</h1>
        <p style="color:#94a3b8;line-height:1.6;">${PREMIUM_PRICE} per month covers the Quicksilver Quant Protocol bot on TradeLocker and future bots as they are released.</p>
        <p style="margin:24px 0;"><a href="${CHECKOUT}" style="background:#10b981;color:#020617;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">Get access</a></p>
      `),
  },
  {
    step: 3,
    daysAfterSignup: 3,
    subject: "Quicksilver Quant Protocol runs on TradeLocker",
    buildHtml: () =>
      dripShell(`
        <h1 style="color:#00e5ff;font-size:20px;">Use it on TradeLocker</h1>
        <p style="color:#94a3b8;line-height:1.6;">The bot is available on TradeLocker. Quicksilver is not a broker.</p>
        <p style="margin:24px 0;"><a href="${BOT_URL}" style="color:#00e5ff;">Read about the TradeLocker bot</a></p>
        <p style="margin:24px 0;"><a href="${CHECKOUT}" style="background:#00e5ff;color:#020617;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">Start for ${PREMIUM_PRICE}</a></p>
      `),
  },
  {
    step: 4,
    daysAfterSignup: 5,
    subject: "More TradeLocker bots are on the way",
    buildHtml: () =>
      dripShell(`
        <h1 style="color:#00e5ff;font-size:20px;">Subscribers get the next bots too</h1>
        <p style="color:#94a3b8;line-height:1.6;">Quicksilver Quant Protocol is live on TradeLocker. More bots are being built and will be included for the same subscribers.</p>
        <p style="margin:24px 0;"><a href="${CHECKOUT}" style="background:#00e5ff;color:#020617;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">Get access — ${PREMIUM_PRICE}/month</a></p>
      `),
  },
  {
    step: 5,
    daysAfterSignup: 7,
    subject: "Last note: TradeLocker bot access",
    buildHtml: () =>
      dripShell(`
        <h1 style="color:#00e5ff;font-size:20px;">Full access is ${PREMIUM_PRICE} per month</h1>
        <p style="color:#94a3b8;line-height:1.6;">Quicksilver Quant Protocol is the automated trading bot for TradeLocker. The bot is ${PREMIUM_PRICE} every 30 days. Mentorship is $179 once for two sessions. Quant Protocol plus a setup and guidance session is $297 at checkout ($98 setup session plus your first $199 month), then ${PREMIUM_PRICE} every 30 days.</p>
        <p style="margin:24px 0;"><a href="${CHECKOUT}" style="background:#10b981;color:#020617;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">Start for ${PREMIUM_PRICE}</a></p>
      `),
  },
];

function dripShell(body: string): string {
  return `<div style="font-family:ui-monospace,monospace;color:#e2e8f0;background:#020617;padding:32px;max-width:560px;">${body}<p style="color:#475569;font-size:11px;margin-top:32px;">Educational software. High risk. No guarantees of profit. Quicksilver is not a broker or prop firm.</p></div>`;
}

function parseViewedLessons(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.filter((x) => typeof x === "string");
  return [];
}

async function isPayingEmail(email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { subscriptionTier: true },
  });
  if (!user) return false;
  return user.subscriptionTier !== "FREE";
}

export async function sendEngagementDripStep(params: {
  leadId: string;
  email: string;
  step: number;
  viewedLessons: unknown;
}): Promise<boolean> {
  const drip = DRIP_STEPS.find((d) => d.step === params.step);
  if (!drip) return false;

  if (await isPayingEmail(params.email)) return false;

  const ok = await sendEmail({
    to: params.email,
    subject: drip.subject,
    html: drip.buildHtml(),
    idempotencyKey: `engagement-drip/${params.leadId}/step-${params.step}`,
    tags: [
      { name: "category", value: "engagement-drip" },
      { name: "step", value: String(params.step) },
      { name: "lead_id", value: params.leadId.slice(0, 256) },
    ],
  });

  if (ok) {
    await prisma.engagementDripLog.create({
      data: { leadId: params.leadId, step: params.step },
    });
    await prisma.engagementLead.update({
      where: { id: params.leadId },
      data: { dripStep: params.step, lastDripAt: new Date() },
    });
  }

  return ok;
}

export async function captureEngagementLead(params: {
  email: string;
  viewedLessons: string[];
  source?: string;
  abStickyBucket?: string;
}): Promise<{ id: string; isNew: boolean }> {
  const email = params.email.trim().toLowerCase();
  const existing = await prisma.engagementLead.findUnique({ where: { email } });

  const mergedLessons = Array.from(
    new Set([
      ...parseViewedLessons(existing?.viewedLessons),
      ...params.viewedLessons,
    ])
  );

  if (existing) {
    await prisma.engagementLead.update({
      where: { email },
      data: {
        viewedLessons: mergedLessons,
        source: params.source ?? existing.source,
        abStickyBucket: params.abStickyBucket ?? existing.abStickyBucket,
      },
    });
    return { id: existing.id, isNew: false };
  }

  const lead = await prisma.engagementLead.create({
    data: {
      email,
      viewedLessons: mergedLessons,
      source: params.source,
      abStickyBucket: params.abStickyBucket,
    },
  });

  if (!(await isPayingEmail(email))) {
    await sendEngagementDripStep({
      leadId: lead.id,
      email,
      step: 1,
      viewedLessons: mergedLessons,
    });
  }

  return { id: lead.id, isNew: true };
}

export async function runEngagementDripBatch(): Promise<{
  processed: number;
  sent: number;
  skipped: number;
}> {
  const leads = await prisma.engagementLead.findMany({
    where: { dripStep: { lt: DRIP_STEPS.length } },
  });

  let sent = 0;
  let skipped = 0;

  for (const lead of leads) {
    if (await isPayingEmail(lead.email)) {
      skipped++;
      continue;
    }

    const nextStep = lead.dripStep + 1;
    const dripConfig = DRIP_STEPS.find((d) => d.step === nextStep);
    if (!dripConfig) {
      skipped++;
      continue;
    }

    const eligibleAt = new Date(lead.createdAt);
    eligibleAt.setDate(eligibleAt.getDate() + dripConfig.daysAfterSignup);

    if (Date.now() < eligibleAt.getTime()) {
      skipped++;
      continue;
    }

    const alreadySent = await prisma.engagementDripLog.findUnique({
      where: { leadId_step: { leadId: lead.id, step: nextStep } },
    });
    if (alreadySent) {
      skipped++;
      continue;
    }

    const ok = await sendEngagementDripStep({
      leadId: lead.id,
      email: lead.email,
      step: nextStep,
      viewedLessons: lead.viewedLessons,
    });
    if (ok) sent++;
    else skipped++;
  }

  return { processed: leads.length, sent, skipped };
}