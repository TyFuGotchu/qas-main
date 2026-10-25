import { createOgImageResponse, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/seo/og-image-response";

export const runtime = "edge";
export const alt = "Quicksilver Quant Protocol automated trading bot for TradeLocker";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return createOgImageResponse("default");
}
