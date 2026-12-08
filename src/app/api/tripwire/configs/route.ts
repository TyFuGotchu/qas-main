import { NextRequest, NextResponse } from "next/server";
import { formatUnits } from "viem";
import {
  QUANT_PROTOCOL_MIN_TOKENS,
  TRIPWIRE_TOKEN_ADDRESS,
  hasQuantConfigAccess,
  tierForBalance,
} from "@/lib/tripwire/config";
import { presetsBundle, TRIPWIRE_PRESETS, type PresetTemplate } from "@/lib/tripwire/presets";
import { readTokenBalance, readTokenDecimals } from "@/lib/tripwire/rpc";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

interface ConfigsResponse {
  ok: boolean;
  presets?: readonly PresetTemplate[];
  bundle?: string;
  balance?: string;
  tierRank?: number;
  error?: string;
}

/**
 * Holder-only config and preset vault. The data itself never ships to a browser
 * that fails the gate: the request is checked against the live on-chain balance,
 * so it requires 1,000,000+ $TRIPWIRE (Tier 13+) and Quant Protocol access.
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("address");

  if (!isEvmAddress(raw)) {
    return NextResponse.json<ConfigsResponse>(
      { ok: false, error: "Enter a valid wallet address." },
      { status: 400 }
    );
  }

  const wallet = normalizeAddress(raw);
  const locked = NextResponse.json<ConfigsResponse>(
    {
      ok: false,
      error: `Configs are reserved for wallets holding ${QUANT_PROTOCOL_MIN_TOKENS.toLocaleString("en-US")}+ $TRIPWIRE (Tier 13+) with Quant Protocol access.`,
    },
    { status: 403 }
  );

  let balance = 0;
  let decimals = 18;

  try {
    const [balanceValue, decimalsValue] = await Promise.all([
      readTokenBalance(TRIPWIRE_TOKEN_ADDRESS, wallet),
      readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS),
    ]);
    if (balanceValue === null) return locked;
    decimals = decimalsValue;
    balance = Number(formatUnits(balanceValue, decimals));
  } catch {
    return NextResponse.json<ConfigsResponse>(
      { ok: false, error: "The $TRIPWIRE balance could not be read right now." },
      { status: 503 }
    );
  }

  const tier = tierForBalance(balance);

  if (!hasQuantConfigAccess({ tier, balanceTokens: balance })) {
    return locked;
  }

  return NextResponse.json<ConfigsResponse>({
    ok: true,
    presets: TRIPWIRE_PRESETS,
    bundle: presetsBundle(),
    balance: String(balance),
    tierRank: tier.rank,
  });
}
