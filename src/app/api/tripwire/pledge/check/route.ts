import { NextRequest, NextResponse } from "next/server";
import { listBadges } from "@/lib/tripwire/db";
import { verifyPledge } from "@/lib/tripwire/pledges";
import type { PledgeResponse } from "@/lib/tripwire/types";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as { wallet?: unknown } | null;

  if (!payload || !isEvmAddress(payload.wallet)) {
    const body: PledgeResponse = { ok: false, error: "Connect a Base wallet first." };
    return NextResponse.json(body, { status: 400 });
  }

  const wallet = normalizeAddress(payload.wallet);

  try {
    const result = await verifyPledge(wallet);
    const body: PledgeResponse = {
      ok: result.outcome !== "broken",
      pledge: result.pledge ?? undefined,
      badges: result.badges.length > 0 ? result.badges : await listBadges(wallet),
      message: result.message,
    };
    return NextResponse.json(body);
  } catch (error) {
    console.error("[tripwire pledge check]", error);
    const body: PledgeResponse = { ok: false, error: "Could not verify the pledge." };
    return NextResponse.json(body, { status: 500 });
  }
}
