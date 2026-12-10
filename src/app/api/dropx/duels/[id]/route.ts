import { NextResponse } from "next/server";
import { dropxStore } from "@/lib/dropx/store";
import { toDuelView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const record = dropxStore.duels.get(params.id);
  if (!record) {
    return NextResponse.json({ ok: false, error: "Challenge not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, duel: toDuelView(record) });
}
