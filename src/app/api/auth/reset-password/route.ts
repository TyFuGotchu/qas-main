import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { readPasswordResetToken } from "@/lib/security/password-reset";
import { validatePassword } from "@/lib/security/password";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ipLimit = checkRateLimit(
    `reset-ip:${getClientIp(request)}`,
    10,
    60 * 60 * 1000
  );
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds ?? 3600);
  }

  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!token || !password) {
    return NextResponse.json(
      { error: "Reset link and a new password are required." },
      { status: 400 }
    );
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.valid) {
    return NextResponse.json(
      { error: passwordCheck.error ?? "Password does not meet requirements." },
      { status: 400 }
    );
  }

  const parsed = await readPasswordResetToken(token);
  if (!parsed) {
    return NextResponse.json(
      { error: "This reset link is invalid or expired. Request a new one." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, passwordHash: true },
  });
  if (!user?.passwordHash || user.passwordHash.slice(-16) !== parsed.fingerprint) {
    return NextResponse.json(
      { error: "This reset link is invalid or expired. Request a new one." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return NextResponse.json({ ok: true });
}
