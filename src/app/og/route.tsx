import { NextRequest } from "next/server";
import {
  createOgImageResponse,
  type OgImageVariant,
} from "@/lib/seo/og-image-response";

export const runtime = "edge";

const VARIANTS = new Set<OgImageVariant>([
  "default",
  "quant-protocol",
  "launch",
  "stack",
]);

/**
 * Stable share-card image for X/social:
 * https://quicksilveralgo.com/og
 * https://quicksilveralgo.com/og?v=quant-protocol
 */
export async function GET(request: NextRequest) {
  const title = request.nextUrl.searchParams.get("title")?.replace(/\s+/g, " ").trim();
  if (title) {
    const kindParam = request.nextUrl.searchParams.get("kind");
    const kind = kindParam === "valid8" || kindParam === "agent" || kindParam === "token" ? kindParam : "default";
    const score = request.nextUrl.searchParams.get("score")?.slice(0, 12) ?? undefined;
    const symbol = request.nextUrl.searchParams.get("symbol")?.slice(0, 16) ?? undefined;
    return createOgImageResponse({ title: title.slice(0, 80), kind, score, symbol });
  }
  const v = request.nextUrl.searchParams.get("v") ?? "default";
  const variant = VARIANTS.has(v as OgImageVariant)
    ? (v as OgImageVariant)
    : "default";
  return createOgImageResponse(variant);
}
