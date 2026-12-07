import { NextRequest, NextResponse } from "next/server";
import { formatUnits, parseUnits } from "viem";
import {
  SUPPLY_REAPER_MIN_TOKENS,
  TRIPWIRE_BURN_ADDRESS,
  TRIPWIRE_CHAIN_ID,
  TRIPWIRE_TOKEN_ADDRESS,
} from "@/lib/tripwire/config";
import { awardBadge, createBurn, findBurnByTx, listBadges, listBurnsRaw } from "@/lib/tripwire/db";
import { readTokenDecimals, verifyBurnTransaction } from "@/lib/tripwire/rpc";
import type { BurnResponse } from "@/lib/tripwire/types";
import { isEvmAddress, isTxHash, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as
    | { wallet?: unknown; txHash?: unknown }
    | null;

  if (!payload || !isEvmAddress(payload.wallet)) {
    const body: BurnResponse = { ok: false, error: "Connect a Base wallet first." };
    return NextResponse.json(body, { status: 400 });
  }

  if (!isTxHash(payload.txHash)) {
    const body: BurnResponse = { ok: false, error: "Enter a valid Base transaction hash." };
    return NextResponse.json(body, { status: 400 });
  }

  const wallet = normalizeAddress(payload.wallet);
  const txHash = payload.txHash.trim().toLowerCase() as `0x${string}`;

  try {
    const decimals = await readTokenDecimals(TRIPWIRE_TOKEN_ADDRESS);

    const existing = await findBurnByTx(txHash);
    if (existing) {
      const rows = await listBurnsRaw(wallet);
      const totalRaw = rows.reduce((sum, value) => {
        try {
          return sum + BigInt(value);
        } catch {
          return sum;
        }
      }, BigInt(0));

      const body: BurnResponse = {
        ok: true,
        alreadyRecorded: true,
        txHash,
        amount: formatUnits(BigInt(existing.amountRaw), decimals),
        totalBurned: formatUnits(totalRaw, decimals),
        badges: await listBadges(wallet),
      };
      return NextResponse.json(body);
    }

    const verification = await verifyBurnTransaction({
      txHash,
      wallet,
      token: TRIPWIRE_TOKEN_ADDRESS,
      burn: TRIPWIRE_BURN_ADDRESS,
    });

    if (!verification.ok || !verification.amountRaw) {
      const body: BurnResponse = {
        ok: false,
        error: verification.error ?? "That burn could not be verified on Base.",
      };
      return NextResponse.json(body, { status: 400 });
    }

    try {
      await createBurn({
        wallet,
        amountRaw: verification.amountRaw,
        txHash,
        chainId: TRIPWIRE_CHAIN_ID,
      });
    } catch (error) {
      if (
        !(
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code?: string }).code === "P2002"
        )
      ) {
        throw error;
      }
    }

    const rows = await listBurnsRaw(wallet);
    const totalRaw = rows.reduce((sum, value) => {
      try {
        return sum + BigInt(value);
      } catch {
        return sum;
      }
    }, BigInt(0));

    const threshold = parseUnits(String(SUPPLY_REAPER_MIN_TOKENS), decimals);
    if (totalRaw >= threshold) {
      await awardBadge(wallet, "supply-reaper", {
        totalBurnedRaw: totalRaw.toString(),
        thresholdTokens: SUPPLY_REAPER_MIN_TOKENS,
      });
    }

    const body: BurnResponse = {
      ok: true,
      txHash,
      amount: formatUnits(BigInt(verification.amountRaw), decimals),
      totalBurned: formatUnits(totalRaw, decimals),
      badges: await listBadges(wallet),
    };
    return NextResponse.json(body);
  } catch (error) {
    console.error("[tripwire burn]", error);
    const body: BurnResponse = { ok: false, error: "Could not record the burn." };
    return NextResponse.json(body, { status: 500 });
  }
}
