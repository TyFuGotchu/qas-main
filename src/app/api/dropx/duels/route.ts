import { NextResponse } from "next/server";
import { DROPX_PUBLIC_URL, DROPX_VIEW_MODE, DUEL_STAKES } from "@/lib/dropx/config";
import { isDuelAsset, isDuelCondition } from "@/lib/dropx/format";
import { createDuelRecord, dropxStore } from "@/lib/dropx/store";
import { toDuelView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

const MAX_HORIZON_MS = 30 * 24 * 60 * 60 * 1000;
const MIN_HORIZON_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        asset?: unknown;
        customAsset?: unknown;
        condition?: unknown;
        targetPrice?: unknown;
        expiresAt?: unknown;
        stakeUsdc?: unknown;
      }
    | null;

  if (!payload) {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  if (!isDuelAsset(payload.asset)) {
    return NextResponse.json(
      { ok: false, error: "Pick BTC, ETH, SOL, BASE, or a custom contract." },
      { status: 400 }
    );
  }

  const customAsset =
    payload.asset === "CUSTOM" && typeof payload.customAsset === "string"
      ? payload.customAsset.trim()
      : "";

  if (payload.asset === "CUSTOM" && (customAsset.length < 2 || customAsset.length > 64)) {
    return NextResponse.json(
      { ok: false, error: "A custom challenge needs a contract or symbol (2–64 characters)." },
      { status: 400 }
    );
  }

  if (!isDuelCondition(payload.condition)) {
    return NextResponse.json({ ok: false, error: "Choose Above or Below." }, { status: 400 });
  }

  const targetPrice = Number(payload.targetPrice);
  if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
    return NextResponse.json({ ok: false, error: "Enter a target price above zero." }, { status: 400 });
  }

  const stakeUsdc = Number(payload.stakeUsdc);
  if (!(DUEL_STAKES as ReadonlyArray<number>).includes(stakeUsdc)) {
    return NextResponse.json(
      { ok: false, error: `Stake must be one of $${DUEL_STAKES.join(", $")}.` },
      { status: 400 }
    );
  }

  const expiresAt = Date.parse(String(payload.expiresAt ?? ""));
  const now = Date.now();
  if (!Number.isFinite(expiresAt)) {
    return NextResponse.json({ ok: false, error: "Set an expiration time." }, { status: 400 });
  }
  if (expiresAt - now < MIN_HORIZON_MS || expiresAt - now > MAX_HORIZON_MS) {
    return NextResponse.json(
      { ok: false, error: "Expiration must be 5 minutes to 30 days out." },
      { status: 400 }
    );
  }

  const record = createDuelRecord({
    asset: payload.asset,
    customAsset: payload.asset === "CUSTOM" ? customAsset : null,
    condition: payload.condition,
    targetPrice,
    stakeUsdc,
    expiresAt,
    now,
  });

  dropxStore.duels.set(record.id, record);

  return NextResponse.json({
    ok: true,
    mode: DROPX_VIEW_MODE,
    duel: toDuelView(record, now),
    shareUrl: `${DROPX_PUBLIC_URL}/duel/${record.id}`,
  });
}
