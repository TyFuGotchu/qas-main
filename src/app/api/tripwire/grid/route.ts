import { NextRequest, NextResponse } from "next/server";
import { readGridState } from "@/lib/tripwire/grid-store";
import type { GridResponse } from "@/lib/tripwire/grid";
import { isEvmAddress, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("wallet");

  if (raw && !isEvmAddress(raw)) {
    const body: GridResponse = { ok: false, error: "Enter a valid wallet address." };
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const grid = await readGridState(raw ? normalizeAddress(raw) : undefined);
    const body: GridResponse = { ok: true, grid };
    return NextResponse.json(body, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    console.error("[tripwire grid] read failed:", error);
    const body: GridResponse = {
      ok: false,
      error: "The sector grid is unavailable right now.",
    };
    return NextResponse.json(body, { status: 500 });
  }
}
