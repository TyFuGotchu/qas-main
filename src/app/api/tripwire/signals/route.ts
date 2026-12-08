import { NextRequest, NextResponse } from "next/server";
import { formatUnits } from "viem";
import { isLiveSignalsEnabled } from "@/lib/signals/feature";
import { startSignalEngine } from "@/lib/signals/engine";
import { getActiveSignals } from "@/lib/signals/store";
import {
  SIGNAL_DESK_MIN_TOKENS,
  TRIPWIRE_TOKEN_ADDRESS,
  tierForBalance,
  tierUnlocksSignalDesk,
} from "@/lib/tripwire/config";
import { readTokenBalance, readTokenDecimals } from "@/lib/tripwire/rpc";
import type { SignalsResponse } from "@/lib/tripwire/types";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("wallet");
  if (!isEvmAddress(raw)) {
    const body: SignalsResponse = { ok: false, error: "Connect a Base wallet first." };
    return NextResponse.json(body, { status: 400 });
  }

  const wallet = normalizeAddress(raw);

  let balanceValue: bigint | null = null;
  let decimals = 18;
  try {
    const [balance, dec] = await Promise.all([
      readTokenBalance(TRIPWIRE_TOKEN_ADDRESS, wallet),
      readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS),
    ]);
    balanceValue = balance;
    decimals = dec;
  } catch {
    const body: SignalsResponse = {
      ok: false,
      code: "rpc_unavailable",
      error: "Base RPC is unavailable, so the holder tier could not be verified.",
    };
    return NextResponse.json(body, { status: 503 });
  }

  if (balanceValue === null) {
    const body: SignalsResponse = {
      ok: false,
      code: "rpc_unavailable",
      error: "Base RPC did not return a balance for this wallet.",
    };
    return NextResponse.json(body, { status: 503 });
  }

  const tier = tierForBalance(Number(formatUnits(balanceValue, decimals)));

  if (!tierUnlocksSignalDesk(tier.key)) {
    const body: SignalsResponse = {
      ok: false,
      tier,
      code: "tier_locked",
      error: `Tier 6 (${SIGNAL_DESK_MIN_TOKENS.toLocaleString("en-US")} $TRIPWIRE) unlocks the Quicksilver signal desk.`,
    };
    return NextResponse.json(body, { status: 403 });
  }

  if (!isLiveSignalsEnabled()) {
    const body: SignalsResponse = {
      ok: false,
      tier,
      code: "engine_offline",
      error: "The Quicksilver signal engine is not enabled on this deployment.",
    };
    return NextResponse.json(body, { status: 503 });
  }

  try {
    startSignalEngine();

    const signals = getActiveSignals()
      .slice(0, 8)
      .map((signal) => ({
        id: signal.id,
        asset: signal.asset,
        direction: signal.direction,
        entryPrice: signal.entryPrice,
        stopLoss: signal.stopLoss,
        takeProfit: signal.takeProfit,
        timestamp: signal.timestamp,
        status: signal.status,
        confluenceScore: signal.confluenceScore,
        reason: signal.reason,
      }));

    const body: SignalsResponse = { ok: true, tier, signals };
    return NextResponse.json(body);
  } catch (error) {
    console.error("[tripwire signals]", error);
    const body: SignalsResponse = {
      ok: false,
      tier,
      code: "engine_error",
      error: "The signal desk could not start.",
    };
    return NextResponse.json(body, { status: 500 });
  }
}
