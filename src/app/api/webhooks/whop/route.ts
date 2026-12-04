import { NextRequest, NextResponse } from "next/server";
import {
  applyWhopMembershipForEmail,
  readMembershipEventRef,
  resolveWhopMemberEmail,
} from "@/lib/whop-membership";
import {
  readWhopWebhookHeaders,
  verifyWhopWebhookSignature,
} from "@/lib/whop-webhook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HANDLED_EVENTS = new Set([
  "membership.activated",
  "membership.updated",
  "membership.deactivated",
]);

const recentWebhookIds = new Map<string, number>();
const WEBHOOK_ID_TTL_MS = 60 * 60 * 1000;

function rememberWebhook(webhookId: string): boolean {
  const now = Date.now();
  if (recentWebhookIds.size > 500) {
    recentWebhookIds.forEach((seenAt, id) => {
      if (now - seenAt > WEBHOOK_ID_TTL_MS) recentWebhookIds.delete(id);
    });
  }
  if (recentWebhookIds.has(webhookId)) return true;
  recentWebhookIds.set(webhookId, now);
  return false;
}

export async function POST(request: NextRequest) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) {
    console.error("[whop-webhook] WHOP_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Webhook secret is not configured" },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const headers = readWhopWebhookHeaders(request.headers);
  const valid = verifyWhopWebhookSignature({
    rawBody,
    headers,
    secret,
  });
  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: { type?: unknown; data?: unknown };
  try {
    event = JSON.parse(rawBody) as { type?: unknown; data?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const type = typeof event.type === "string" ? event.type : "";
  if (!HANDLED_EVENTS.has(type)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const webhookId = headers.webhookId?.trim() ?? "";
  if (webhookId && recentWebhookIds.has(webhookId)) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const email = await resolveWhopMemberEmail(readMembershipEventRef(event.data));
    if (!email) {
      if (webhookId) rememberWebhook(webhookId);
      return NextResponse.json({ ok: true, matched: false });
    }

    const result = await applyWhopMembershipForEmail(email);
    if (result === "error") {
      return NextResponse.json({ error: "Whop membership lookup failed" }, { status: 500 });
    }

    if (webhookId) rememberWebhook(webhookId);
    return NextResponse.json({ ok: true, matched: result === "matched" });
  } catch (error) {
    console.error("[whop-webhook] handler failed", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
