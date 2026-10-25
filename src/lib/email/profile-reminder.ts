import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/resend";

const PROFILE_REMINDER_STEP = 0;

export async function triggerProfileSetupReminder(params: {
  userId: string;
  email: string;
  name: string | null;
}): Promise<boolean> {
  const existing = await prisma.onboardingEmailLog.findUnique({
    where: {
      userId_step: { userId: params.userId, step: PROFILE_REMINDER_STEP },
    },
  });

  if (existing) return false;

  const displayName = params.name ?? params.email.split("@")[0];
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "https://quicksilveralgo.com";

  const ok = await sendEmail({
    to: params.email,
    subject: "Finish your Quicksilver account",
    html: `
      <div style="font-family:ui-monospace,monospace;color:#e2e8f0;background:#020617;padding:32px;max-width:560px;">
        <h1 style="color:#00e5ff;font-size:20px;">One step left, ${displayName}</h1>
        <p style="color:#94a3b8;line-height:1.6;">Finish your account so you can use the Quicksilver Quant Protocol bot on TradeLocker.</p>
        <p style="margin-top:24px;">
          <a href="${appUrl}/onboarding/profile" style="display:inline-block;background:rgba(0,229,255,0.15);border:1px solid rgba(0,229,255,0.5);color:#00e5ff;padding:12px 20px;text-decoration:none;border-radius:8px;font-size:14px;">
            Finish account →
          </a>
        </p>
        <p style="color:#64748b;font-size:12px;margin-top:24px;">Educational software. High risk. No guarantees of profit.</p>
      </div>`,
    idempotencyKey: `profile-reminder/${params.userId}`,
    tags: [
      { name: "category", value: "profile-reminder" },
      { name: "user_id", value: params.userId.slice(0, 256) },
    ],
  });

  if (ok) {
    await prisma.onboardingEmailLog.create({
      data: { userId: params.userId, step: PROFILE_REMINDER_STEP },
    });
  }

  return ok;
}