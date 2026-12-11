import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://quicksilveralgo.com";

/** Content freshness signal for Google (update when money pages materially improve). */
export const SEO_CONTENT_REFRESHED = "2026-08-03";

export function absoluteUrl(path: string): string {
  const origin = SITE_URL.replace(/\/$/, "");
  if (path.startsWith("http")) {
    const url = new URL(path);
    const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
    return pathname === "/" ? url.origin : `${url.origin}${pathname}`;
  }
  const normalized = (path.startsWith("/") ? path : `/${path}`).replace(/\/+$/, "") || "/";
  return normalized === "/" ? origin : `${origin}${normalized}`;
}

/**
 * Metadata for commercial / ranking-priority pages.
 * - Absolute title (avoids template dilution)
 * - Self-referencing canonical
 * - Indexable robots + large snippets
 * - OG/Twitter cards for share + discovery
 */
export function rankingPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedAt?: string;
  modifiedAt?: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(params.path);
  const title = params.title.replace(/\s+/g, " ").trim().slice(0, 60);
  const description = params.description.replace(/\s+/g, " ").trim().slice(0, 155);
  const modified = params.modifiedAt ?? params.publishedAt ?? SEO_CONTENT_REFRESHED;

  /** 1200×630 share card — path maps to /og?v=… (see src/app/og/route.tsx) */
  const ogVariant =
    params.path === "/quant-protocol" || params.path.startsWith("/quant-protocol")
      ? "quant-protocol"
      : params.path === "/launch" || params.path.startsWith("/launch")
        ? "launch"
        : params.path === "/" || params.path === ""
          ? "default"
          : "stack";
  const ogImageUrl = absoluteUrl(`/og?v=${ogVariant}`);

  return {
    title: { absolute: title },
    description,
    keywords: params.keywords,
    alternates: { canonical: url },
    robots: params.noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type: params.type ?? "website",
      url,
      title,
      description,
      siteName: "Quicksilver Algo Systems",
      locale: "en_US",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/png",
        },
      ],
      ...(params.publishedAt ? { publishedTime: params.publishedAt } : {}),
      ...(modified ? { modifiedTime: modified } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
