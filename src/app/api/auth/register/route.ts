import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, jsonWithSession } from "@/lib/auth";
import { toUserSession } from "@/lib/session-user";
import { normalizeEmail } from "@/lib/security/origin";
import { validatePassword } from "@/lib/security/password";
import {
  enforceRateLimit,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import {
  isDisposableEmail,
  verifyRecaptchaToken,
} from "@/lib/security/recaptcha";
import {
  ensureUserReferralCode,
  generateReferralCode,
  resolveReferrerIdByCode,
} from "@/lib/referrals";
import { syncUserPremiumFromWhop } from "@/lib/whop-membership";

const REGISTER_LIMIT = 5;
const REGISTER_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const rateLimit = enforceRateLimit(
      request,
      "auth-register",
      REGISTER_LIMIT,
      REGISTER_WINDOW_MS
    );
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.retryAfterSeconds ?? 60);
    }

    const body = await request.json();
    const { email, password, name, recaptchaToken, referralCode } = body as {
      email: string;
      password: string;
      name?: string;
      recaptchaToken?: string;
      referralCode?: string;
    };

    if (!email || !password || !name?.trim()) {
      return NextResponse.json(
        { error: "Email, display name, and password are required" },
        { status: 400 }
      );
    }

    const normalizedEmail = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 }
      );
    }

    if (isDisposableEmail(normalizedEmail)) {
      return NextResponse.json(
        {
          error:
            "Please use a permanent email address (temporary/disposable emails are not allowed)",
        },
        { status: 400 }
      );
    }

    const captcha = await verifyRecaptchaToken(
      recaptchaToken,
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        request.headers.get("x-real-ip")
    );
    if (!captcha.ok) {
      return NextResponse.json(
        { error: captcha.error ?? "Captcha verification failed" },
        { status: 400 }
      );
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      return NextResponse.json(
        { error: passwordCheck.error },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const referredById = await resolveReferrerIdByCode(referralCode);

    let ownCode = generateReferralCode();
    for (let i = 0; i < 5; i++) {
      const clash = await prisma.user.findUnique({
        where: { referralCode: ownCode },
        select: { id: true },
      });
      if (!clash) break;
      ownCode = generateReferralCode();
    }

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        name: name.trim(),
        passwordHash,
        accountTier: "Free",
        subscriptionTier: "FREE",
        onboardingComplete: false,
        referralCode: ownCode,
        // Never self-refer (impossible at create) — skip if invalid code
        referredById: referredById ?? undefined,
      },
    });

    // If code allocation somehow failed uniqueness, ensure later
    try {
      await ensureUserReferralCode(user.id);
    } catch {
      /* non-fatal */
    }

    await syncUserPremiumFromWhop(user.id, { force: true });
    const freshUser = await prisma.user.findUnique({
      where: { id: user.id },
    });
    const sessionUser = toUserSession(freshUser ?? user);
    const token = await createSessionToken(sessionUser);

    return jsonWithSession({ user: sessionUser }, token);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Registration error:", message, error);
    return NextResponse.json(
      {
        error: "Internal server error",
        ...(process.env.NODE_ENV === "production"
          ? {}
          : { detail: message }),
      },
      { status: 500 }
    );
  }
}

