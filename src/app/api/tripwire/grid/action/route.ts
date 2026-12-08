import { NextRequest, NextResponse } from "next/server";
import { submitGridAction } from "@/lib/tripwire/grid-store";
import { GRID_TILE_IDS, type GridActionKind, type GridActionResponse } from "@/lib/tripwire/grid";
import { isEvmAddress, isTxHash, normalizeAddress } from "@/lib/tripwire/validation";

export const dynamic = "force-dynamic";

const ACTIONS: GridActionKind[] = ["capture", "fortify", "mine"];

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as
    | { wallet?: unknown; txHash?: unknown; tileId?: unknown; action?: unknown }
    | null;

  if (!payload || !isEvmAddress(payload.wallet)) {
    const body: GridActionResponse = { ok: false, error: "Connect a Base wallet first." };
    return NextResponse.json(body, { status: 400 });
  }

  if (!isTxHash(payload.txHash)) {
    const body: GridActionResponse = { ok: false, error: "Enter a valid Base transaction hash." };
    return NextResponse.json(body, { status: 400 });
  }

  if (typeof payload.tileId !== "string" || !GRID_TILE_IDS.includes(payload.tileId)) {
    const body: GridActionResponse = { ok: false, error: "Choose a tile between A1 and E5." };
    return NextResponse.json(body, { status: 400 });
  }

  if (typeof payload.action !== "string" || !ACTIONS.includes(payload.action as GridActionKind)) {
    const body: GridActionResponse = { ok: false, error: "Choose capture, fortify, or mine." };
    return NextResponse.json(body, { status: 400 });
  }

  const result = await submitGridAction({
    wallet: normalizeAddress(payload.wallet),
    txHash: payload.txHash.trim().toLowerCase() as `0x${string}`,
    tileId: payload.tileId,
    action: payload.action as GridActionKind,
  });

  if (!result.ok) {
    const body: GridActionResponse = { ok: false, error: result.error };
    return NextResponse.json(body, { status: result.status });
  }

  const body: GridActionResponse = {
    ok: true,
    grid: result.grid,
    tileId: payload.tileId,
    action: payload.action as GridActionKind,
    txHash: payload.txHash.trim().toLowerCase(),
    burnedAmount: result.burnedAmount,
    message: `Move confirmed: ${Math.round(result.burnedAmount).toLocaleString("en-US")} $TRIPWIRE verified on Base.`,
  };
  return NextResponse.json(body);
}
