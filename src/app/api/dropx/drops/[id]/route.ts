import { NextResponse } from "next/server";
import { dropxStore } from "@/lib/dropx/store";
import { toDropView } from "@/lib/dropx/views";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const drop = dropxStore.drops.get(params.id);
  if (!drop) {
    return NextResponse.json({ ok: false, error: "Drop not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, drop: toDropView(drop) });
}
