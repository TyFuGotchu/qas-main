import type { Metadata } from "next";

/** Production host. Canonicals never use a trailing slash. */
export const SITE_ORIGIN = "https://quicksilveralgo.com";

export type OgKind = "default" | "valid8" | "agent" | "token";

export function clipText(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max);
  const space = sliced.lastIndexOf(" ");
  return (space > 40 ? sliced.slice(0, space) : sliced).trim();
}

/** Absolute canonical URL on the production host, without a trailing slash. */
export function canonicalUrl(path: string): string {
  const raw = path.startsWith("http") ? new URL(path).pathname : path;
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  const trimmed = withLeading.length > 1 ? withLeading.replace(/\/+$/, "") : "/";
  return trimmed === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${trimmed}`;
}

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  kind?: OgKind;
  score?: string | number | null;
  symbol?: string;
}): Metadata {
  const title = clipText(input.title, 60);
  const description = clipText(input.description, 155);
  const url = canonicalUrl(input.path);
  const params = new URLSearchParams();
  params.set("title", title);
  if (input.kind && input.kind !== "default") params.set("kind", input.kind);
  if (input.score != null && input.score !== "") params.set("score", String(input.score));
  if (input.symbol) params.set("symbol", input.symbol);
  const image = `/og?${params.toString()}`;
  return {
    title: { absolute: title },
    description,
    keywords: input.keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Quicksilver Algo Systems",
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function tokenPageMetadata(
  token: { name: string; ticker: string; chain: string; description: string },
  path: string
): Metadata {
  return pageMetadata({
    title: `${token.name} ($${token.ticker}) on ${token.chain}`,
    description: `${token.name} ($${token.ticker}) on ${token.chain}. ${token.description}`,
    path,
    kind: "token",
    symbol: token.ticker,
  });
}

/** Signed-in and utility routes: unique tags, not for the index. */
export function privatePageMetadata(input: Parameters<typeof pageMetadata>[0]): Metadata {
  return {
    ...pageMetadata(input),
    robots: { index: false, follow: false },
  };
}
