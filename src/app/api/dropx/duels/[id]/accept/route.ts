import { NextResponse } from "next/server";
import { dropxStore } from "@/lib/dropx/store";
import { toDuelView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const record = dropxStore.duels.get(params.id);
  if (!record) {
    return NextResponse.json({ ok: false, error: "Challenge not found." }, { status: 404 });
  }

  const payload = (await request.json().catch(() => null)) as { wallet?: unknown } | null;
  const wallet = typeof payload?.wallet === "string" ? payload.wallet : null;
  const now = Date.now();

  if (record.acceptedAt !== null) {
    return NextResponse.json(
      { ok: false, error: "This challenge is already matched.", duel: toDuelView(record, now) },
      { status: 409 }
    );
  }

  if (now >= record.acceptDeadline) {
    return NextResponse.json(
      {
        ok: false,
        error: "The accept window closed. The challenger's stake auto-refunds.",
        duel: toDuelView(record, now),
      },
      { status: 410 }
    );
  }

  if (now >= record.expiresAt) {
    return NextResponse.json(
      { ok: false, error: "This challenge passed its expiration before it was accepted." },
      { status: 410 }
    );
  }

  record.acceptedAt = now;

  return NextResponse.json({
    ok: true,
    matchedBy: wallet,
    escrow: "both stakes locked",
    duel: toDuelView(record, now),
  });
}
