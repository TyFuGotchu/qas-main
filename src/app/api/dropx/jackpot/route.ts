import { NextResponse } from "next/server";
import {
  DROPX_GOLDEN_LINK_ODDS,
  DROPX_HOLDER_FEE_BPS,
  DROPX_PROTOCOL_FEE_BPS,
  DROPX_VIEW_MODE,
  DROP_TIMERS,
} from "@/lib/dropx/config";
import { jackpotState } from "@/lib/dropx/jackpot";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: DROPX_VIEW_MODE,
    jackpot: jackpotState(),
    odds: DROPX_GOLDEN_LINK_ODDS,
    fees: { standardBps: DROPX_PROTOCOL_FEE_BPS, holderBps: DROPX_HOLDER_FEE_BPS },
    timers: DROP_TIMERS,
  });
}
