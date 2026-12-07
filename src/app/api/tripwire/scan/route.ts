import { NextRequest, NextResponse } from "next/server";
import { RISK_SHARE_THRESHOLD } from "@/lib/tripwire/config";
import { awardBadge } from "@/lib/tripwire/db";
import { ScanError, scanToken } from "@/lib/tripwire/scan";
import type { ScanResponse } from "@/lib/tripwire/types";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json().catch(() => null)) as
      | { address?: unknown; wallet?: unknown }
      | null;

    if (!payload || !isEvmAddress(payload.address)) {
      const body: ScanResponse = { ok: false, error: "Enter a valid Base contract address." };
      return NextResponse.json(body, { status: 400 });
    }

    const address = normalizeAddress(payload.address);
    const scan = await scanToken(address, request.nextUrl.origin);

    if (isEvmAddress(payload.wallet) && scan.score >= RISK_SHARE_THRESHOLD) {
      try {
        await awardBadge(normalizeAddress(payload.wallet), "rug-dodger", {
          token: address,
          score: scan.score,
        });
      } catch (error) {
        console.error("[tripwire scan] badge award failed:", error);
      }
    }

    const body: ScanResponse = { ok: true, scan };
    return NextResponse.json(body);
  } catch (error) {
    if (error instanceof ScanError) {
      const body: ScanResponse = { ok: false, error: error.message };
      return NextResponse.json(body, { status: error.status });
    }
    console.error("[tripwire scan]", error);
    const body: ScanResponse = { ok: false, error: "The scan failed. Try again in a moment." };
    return NextResponse.json(body, { status: 500 });
  }
}
