import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmailDetailed } from "@/lib/email/resend";
import { normalizeEmail } from "@/lib/security/origin";
import { createPasswordResetToken } from "@/lib/security/password-reset";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { SUPPORT_EMAIL } from "@/lib/support";

export const dynamic = "force-dynamic";

const GENERIC_OK = {
  ok: true,
  message: "If an account exists for that email, we sent a reset link.",
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? normalizeEmail(body.email) : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`forgot-ip:${ip}`, 5, 60 * 60 * 1000);
  const emailLimit = checkRateLimit(`forgot-email:${email}`, 3, 60 * 60 * 1000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return rateLimitResponse(
      ipLimit.retryAfterSeconds ?? emailLimit.retryAfterSeconds ?? 3600
    );
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, passwordHash: true },
  });

  if (!user?.passwordHash) {
    return NextResponse.json(GENERIC_OK);
  }

  const token = await createPasswordResetToken(user.id, user.passwordHash);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://quicksilveralgo.com";
  const resetUrl = `${siteUrl}/reset-password?token=${encodeURIComponent(token)}`;

  const sent = await sendEmailDetailed({
    to: user.email,
    subject: "Reset your Quicksilver password",
    replyTo: SUPPORT_EMAIL,
    idempotencyKey: `password-reset/${user.id}/${new Date().toISOString().slice(0, 13)}`,
    html: `<div style="font-family:ui-sans-serif,system-ui,sans-serif;color:#e2e8f0;background:#020617;padding:32px;max-width:560px;line-height:1.6;">
      <h1 style="color:#f8fafc;font-size:20px;">Reset your password</h1>
      <p>This link expires in one hour. If you did not ask for it, you can ignore this email.</p>
      <p><a href="${resetUrl}" style="color:#7FE7DC;">Choose a new password</a></p>
      <p style="color:#94a3b8;font-size:13px;word-break:break-all;">${resetUrl}</p>
    </div>`,
    text: `Reset your Quicksilver password. This link expires in one hour. If you did not ask for it, ignore this email.\n\n${resetUrl}`,
  });

  if (!sent.ok) {
    console.error("[forgot-password] email failed", sent.error);
  }

  return NextResponse.json(GENERIC_OK);
}
