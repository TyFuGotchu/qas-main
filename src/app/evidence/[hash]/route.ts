import { NextResponse } from "next/server";
import { evidenceByHash } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { hash: string } }) {
  const hash = params.hash.replace(/\.json$/, "");
  const body = await evidenceByHash(hash);
  if (!body) return NextResponse.json({ error: { code: "not_found", message: "No evidence for that hash" } }, { status: 404 });
  return new NextResponse(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=86400, immutable",
    },
  });
}
