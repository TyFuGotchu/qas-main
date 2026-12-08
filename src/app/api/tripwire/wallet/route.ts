import { NextRequest, NextResponse } from "next/server";
import { formatUnits } from "viem";
import {
  TRIPWIRE_TOKEN_ADDRESS,
  tierForBalance,
  tierUnlocksSignalDesk,
} from "@/lib/tripwire/config";
import { listBadges, listBurnsRaw, listPledges } from "@/lib/tripwire/db";
import { countSectorWins } from "@/lib/tripwire/grid-store";
import { verifyPledge } from "@/lib/tripwire/pledges";
import { readTokenBalance, readTokenDecimals } from "@/lib/tripwire/rpc";
import type { PledgeView, WalletResponse } from "@/lib/tripwire/types";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("address");

  if (!isEvmAddress(raw)) {
    return NextResponse.json({ ok: false, error: "Enter a valid wallet address." }, { status: 400 });
  }

  const wallet = normalizeAddress(raw);

  let rawBalance = "0";
  let balance = "0";
  let decimals = 18;
  let rpc = false;

  try {
    const [balanceValue, decimalsValue] = await Promise.all([
      readTokenBalance(TRIPWIRE_TOKEN_ADDRESS, wallet),
      readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS),
    ]);
    decimals = decimalsValue;
    if (balanceValue !== null) {
      rawBalance = balanceValue.toString();
      balance = formatUnits(balanceValue, decimals);
      rpc = true;
    }
  } catch {
    rpc = false;
  }

  let pledges: PledgeView[] = [];
  let badges: WalletResponse["badges"] = [];
  let burned = "0";
  let dbError: string | undefined;

  try {
    pledges = await listPledges(wallet);

    const active = pledges.find((pledge) => pledge.status === "ACTIVE");
    if (active && new Date(active.endsAt).getTime() <= Date.now()) {
      await verifyPledge(wallet).catch(() => null);
      pledges = await listPledges(wallet);
    }

    badges = await listBadges(wallet);
  } catch (error) {
    console.error("[tripwire wallet] pledge/badge read failed:", error);
    dbError = "Pledge and badge storage is unavailable right now.";
  }

  try {
    const rows = await listBurnsRaw(wallet);
    const totalRaw = rows.reduce((sum, value) => {
      try {
        return sum + BigInt(value);
      } catch {
        return sum;
      }
    }, BigInt(0));
    burned = formatUnits(totalRaw, decimals);
  } catch {
    burned = "0";
  }

  const tier = tierForBalance(Number(balance));
  const sectorWins = await countSectorWins(wallet);

  const body: WalletResponse = {
    ok: true,
    wallet,
    balance,
    rawBalance,
    decimals,
    symbol: "TRIPWIRE",
    tier,
    badges,
    pledges,
    burned,
    sectorWins,
    canAccessSignals: tierUnlocksSignalDesk(tier.key),
    rpc,
    ...(dbError ? { error: dbError } : {}),
  };

  return NextResponse.json(body);
}
