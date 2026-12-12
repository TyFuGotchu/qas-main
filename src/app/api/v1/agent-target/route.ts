import { NextResponse } from "next/server";
import { resolveAgent } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

/** Canonical id for a duplicate agent page. Middleware turns `{ to }` into a 301. */
export async function GET(request: Request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 0) return NextResponse.json({ to: null });
  try {
    const gate = await resolveAgent(id);
    return NextResponse.json({ to: gate.kind === "redirect" ? gate.id : null });
  } catch {
    return NextResponse.json({ to: null });
  }
}
