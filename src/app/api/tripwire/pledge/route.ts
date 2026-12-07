import { NextRequest, NextResponse } from "next/server";
import { PLEDGE_DURATIONS, TRIPWIRE_TOKEN_ADDRESS } from "@/lib/tripwire/config";
import { createPledge, getActivePledge, listBadges, listPledges } from "@/lib/tripwire/db";
import { readTokenBalance } from "@/lib/tripwire/rpc";
import type { PledgeResponse } from "@/lib/tripwire/types";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

const ALLOWED_DURATIONS: readonly number[] = PLEDGE_DURATIONS;

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("wallet");
  if (!isEvmAddress(raw)) {
    return NextResponse.json({ ok: false, error: "Enter a valid wallet address." }, { status: 400 });
  }

  const wallet = normalizeAddress(raw);

  try {
    const [pledges, badges] = await Promise.all([listPledges(wallet), listBadges(wallet)]);
    const body: PledgeResponse = { ok: true, pledges, badges };
    return NextResponse.json(body);
  } catch (error) {
    console.error("[tripwire pledge GET]", error);
    const body: PledgeResponse = { ok: false, error: "Could not load pledges." };
    return NextResponse.json(body, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as
    | { wallet?: unknown; durationDays?: unknown }
    | null;

  if (!payload || !isEvmAddress(payload.wallet)) {
    const body: PledgeResponse = { ok: false, error: "Connect a Base wallet first." };
    return NextResponse.json(body, { status: 400 });
  }

  const durationDays = Number(payload.durationDays);
  if (!ALLOWED_DURATIONS.includes(durationDays)) {
    const body: PledgeResponse = { ok: false, error: "Choose a 7, 14, or 30-day pledge." };
    return NextResponse.json(body, { status: 400 });
  }

  const wallet = normalizeAddress(payload.wallet);

  try {
    const existing = await getActivePledge(wallet);
    if (existing) {
      const body: PledgeResponse = {
        ok: false,
        pledge: existing,
        error: "This wallet already has an active pledge.",
      };
      return NextResponse.json(body, { status: 409 });
    }

    const balance = await readTokenBalance(TRIPWIRE_TOKEN_ADDRESS, wallet);
    if (balance === null) {
      const body: PledgeResponse = {
        ok: false,
        error: "Base RPC is unavailable, so the $TRIPWIRE balance could not be verified.",
      };
      return NextResponse.json(body, { status: 503 });
    }

    if (balance <= BigInt(0)) {
      const body: PledgeResponse = {
        ok: false,
        error: "A no-sell pledge needs a $TRIPWIRE balance in this wallet.",
      };
      return NextResponse.json(body, { status: 400 });
    }

    const endsAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    const pledge = await createPledge({
      wallet,
      durationDays,
      startingBalance: balance.toString(),
      endsAt,
    });

    const body: PledgeResponse = {
      ok: true,
      pledge,
      message: `${durationDays}-day no-sell pledge started. Outbound $TRIPWIRE transfers break it.`,
    };
    return NextResponse.json(body);
  } catch (error) {
    console.error("[tripwire pledge POST]", error);
    const body: PledgeResponse = { ok: false, error: "Could not start the pledge." };
    return NextResponse.json(body, { status: 500 });
  }
}
