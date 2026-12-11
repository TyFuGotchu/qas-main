import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { badgeJson, badgeSvg } from "@/lib/valid8/badge";
import { getAgent } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { agentId: string } }) {
  const id = Number(params.agentId);
  const agent = Number.isInteger(id) ? await getAgent(id) : null;
  const input = {
    score: agent?.score ?? null,
    status: agent?.status_label ?? null,
    founding: agent?.founding === 1,
    junk: agent?.reg_status === "junk",
  };
  const format = new URL(request.url).searchParams.get("format");
  if (format === "json") {
    return NextResponse.json(badgeJson(input), {
      headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" },
    });
  }
  const svg = badgeSvg(input);
  const etag = `"${createHash("sha1").update(svg).digest("hex")}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: { etag, "cache-control": "public, max-age=300" } });
  }
  return new NextResponse(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      etag,
      "access-control-allow-origin": "*",
    },
  });
}
