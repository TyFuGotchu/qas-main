import { NextResponse } from "next/server";
import { isEvmAddress, roundAmount } from "@/lib/dropx/format";
import {
  claimShare,
  dropRemaining,
  dropStatus,
  dropxStore,
  goldenLinkHit,
  hashAnswer,
  hashSecret,
} from "@/lib/dropx/store";
import { toDropView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const drop = dropxStore.drops.get(params.id);
  if (!drop) {
    return NextResponse.json({ ok: false, error: "Drop not found." }, { status: 404 });
  }

  const now = Date.now();
  const status = dropStatus(drop, now);
  if (status === "expired") {
    return NextResponse.json(
      {
        ok: false,
        status,
        error: "This drop expired. The full balance auto-refunds to the sender.",
        refundedToCreator: true,
      },
      { status: 410 }
    );
  }
  if (status === "depleted") {
    return NextResponse.json(
      { ok: false, status, error: "Every slot in this drop is already claimed." },
      { status: 409 }
    );
  }

  const payload = (await request.json().catch(() => null)) as
    | { secret?: unknown; answer?: unknown; wallet?: unknown }
    | null;

  const secret = typeof payload?.secret === "string" ? payload.secret.trim() : "";
  const answer = typeof payload?.answer === "string" ? payload.answer : "";

  const secretOk = secret.length > 0 && hashSecret(drop.id, secret) === drop.secretHash;
  const answerOk =
    drop.answerHash !== null &&
    answer.trim().length > 0 &&
    hashAnswer(drop.id, answer) === drop.answerHash;

  if (drop.lockKind === "question" && !secretOk && !answerOk) {
    return NextResponse.json(
      { ok: false, error: "That answer does not open this drop." },
      { status: 403 }
    );
  }

  const share = roundAmount(Math.min(claimShare(drop), dropRemaining(drop)), drop.asset === "USDC" ? 2 : 6);
  if (!Number.isFinite(share) || share <= 0) {
    return NextResponse.json(
      { ok: false, status: "depleted", error: "Nothing left to claim in this drop." },
      { status: 409 }
    );
  }

  const wallet = isEvmAddress(payload?.wallet) ? (payload?.wallet as string) : null;
  const claimIndex = drop.claims.length + 1;

  drop.claims.push({ wallet, amount: share, claimedAt: now });
  drop.claimedAmount = roundAmount(drop.claimedAmount + share, 6);

  const jackpot = goldenLinkHit(`${drop.id}:${wallet ?? "anon"}:${claimIndex}:${now}`);

  return NextResponse.json({
    ok: true,
    amount: share,
    asset: drop.asset,
    claimIndex,
    goldenLink: jackpot,
    mode: drop.mode,
    drop: toDropView(drop, now),
  });
}
