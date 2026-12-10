import { NextResponse } from "next/server";
import {
  DROPX_MAX_DROP_AMOUNT,
  DROPX_MAX_RAIN_WINNERS,
  DROPX_MIN_RAIN_WINNERS,
  DROPX_PUBLIC_URL,
  DROP_TIMERS,
  DROPX_VIEW_MODE,
} from "@/lib/dropx/config";
import { isDropAsset, isDropTimerKey, roundAmount } from "@/lib/dropx/format";
import {
  createId,
  createSecret,
  dropxStore,
  hashAnswer,
  hashSecret,
} from "@/lib/dropx/store";
import type { DropRecord } from "@/lib/dropx/types";
import { toDropView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        asset?: unknown;
        amount?: unknown;
        mode?: unknown;
        maxClaims?: unknown;
        timer?: unknown;
        lockKind?: unknown;
        question?: unknown;
        answer?: unknown;
      }
    | null;

  if (!payload) {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  if (!isDropAsset(payload.asset)) {
    return NextResponse.json({ ok: false, error: "Choose USDC or ETH." }, { status: 400 });
  }

  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ ok: false, error: "Enter an amount above zero." }, { status: 400 });
  }
  if (amount > DROPX_MAX_DROP_AMOUNT) {
    return NextResponse.json(
      { ok: false, error: `Preview drops cap at ${DROPX_MAX_DROP_AMOUNT.toLocaleString("en-US")}.` },
      { status: 400 }
    );
  }

  const mode = payload.mode === "rain" ? "rain" : payload.mode === "all" ? "all" : null;
  if (!mode) {
    return NextResponse.json(
      { ok: false, error: "Pick First Click Takes All or Multi-Claim Rain Split." },
      { status: 400 }
    );
  }

  let maxClaims = 1;
  if (mode === "rain") {
    const parsed = Math.trunc(Number(payload.maxClaims));
    if (!Number.isFinite(parsed) || parsed < DROPX_MIN_RAIN_WINNERS || parsed > DROPX_MAX_RAIN_WINNERS) {
      return NextResponse.json(
        {
          ok: false,
          error: `Rain drops need ${DROPX_MIN_RAIN_WINNERS}–${DROPX_MAX_RAIN_WINNERS} winners.`,
        },
        { status: 400 }
      );
    }
    maxClaims = parsed;
  }

  if (!isDropTimerKey(payload.timer)) {
    return NextResponse.json({ ok: false, error: "Choose a self-destruct timer." }, { status: 400 });
  }

  const lockKind = payload.lockKind === "question" ? "question" : "none";
  const question = typeof payload.question === "string" ? payload.question.trim() : "";
  const answer = typeof payload.answer === "string" ? payload.answer.trim() : "";

  if (lockKind === "question") {
    if (question.length < 3 || question.length > 140) {
      return NextResponse.json(
        { ok: false, error: "The lock prompt needs 3–140 characters." },
        { status: 400 }
      );
    }
    if (!answer) {
      return NextResponse.json({ ok: false, error: "Add an answer for the lock." }, { status: 400 });
    }
  }

  const timer = DROP_TIMERS.find((entry) => entry.key === payload.timer);
  const now = Date.now();
  const id = createId(12);
  const secret = createSecret();
  const expiresAt = now + (timer?.ms ?? 60 * 60 * 1000);

  const drop: DropRecord = {
    id,
    asset: payload.asset,
    amount: roundAmount(amount, payload.asset === "USDC" ? 2 : 6),
    mode,
    maxClaims,
    timerKey: payload.timer,
    createdAt: now,
    expiresAt,
    lockKind,
    question: lockKind === "question" ? question : null,
    answerHash: lockKind === "question" ? hashAnswer(id, answer) : null,
    secretHash: hashSecret(id, secret),
    claimedAmount: 0,
    claims: [],
  };

  dropxStore.drops.set(id, drop);

  return NextResponse.json({
    ok: true,
    mode: DROPX_VIEW_MODE,
    drop: toDropView(drop, now),
    secret,
    claimUrl: `${DROPX_PUBLIC_URL}/claim/${id}#${secret}`,
  });
}
