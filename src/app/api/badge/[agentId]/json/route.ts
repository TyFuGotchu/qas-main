import { NextResponse } from "next/server";
import { badgeJson } from "@/lib/valid8/badge";
import { getAgent } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { agentId: string } }) {
  const id = Number(params.agentId);
  const agent = Number.isInteger(id) ? await getAgent(id) : null;
  return NextResponse.json(
    badgeJson({
      score: agent?.score ?? null,
      status: agent?.status_label ?? null,
      founding: agent?.founding === 1,
      junk: agent?.reg_status === "junk",
    }),
    { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } }
  );
}
