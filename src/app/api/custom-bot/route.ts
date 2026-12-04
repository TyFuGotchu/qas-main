import { NextRequest, NextResponse } from "next/server";
import { sendEmailDetailed } from "@/lib/email/resend";
import { normalizeEmail } from "@/lib/security/origin";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { SUPPORT_EMAIL } from "@/lib/support";

export const dynamic = "force-dynamic";

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function POST(request: NextRequest) {
  const ipLimit = checkRateLimit(
    `custom-bot:${getClientIp(request)}`,
    5,
    60 * 60 * 1000
  );
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds ?? 3600);
  }

  const body = await request.json().catch(() => null);
  const name = clean(body?.name, 120);
  const email = normalizeEmail(clean(body?.email, 200));
  const details = clean(body?.details, 4000);

  if (!name || !email.includes("@") || details.length < 20) {
    return NextResponse.json(
      { error: "Name, a valid email, and a short description are required." },
      { status: 400 }
    );
  }

  const sent = await sendEmailDetailed({
    to: SUPPORT_EMAIL,
    replyTo: email,
    subject: `Custom bot inquiry — ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${details}`,
    html: `<div style="font-family:ui-sans-serif,system-ui,sans-serif;line-height:1.5;">
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p>${escapeHtml(details).replace(/\n/g, "<br/>")}</p>
    </div>`,
  });

  if (!sent.ok) {
    console.error("[custom-bot] email failed", sent.error);
    return NextResponse.json(
      { error: `Could not send the inquiry. Email ${SUPPORT_EMAIL} directly.` },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
