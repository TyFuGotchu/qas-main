import type { MetadataRoute } from "next";
import { seoPages } from "@/lib/seo/articles";
import { lastEdited } from "@/lib/seo/last-modified";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://quicksilveralgo.com";

const STATIC_PAGES: {
  path: string;
  file: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
}[] = [
  { path: "/", file: "src/app/(public)/page.tsx", priority: 1, changeFrequency: "weekly" },
  {
    path: "/tripwire",
    file: "src/app/(public)/tripwire/page.tsx",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    path: "/tripwire/how-to-spot-a-rug",
    file: "src/app/(public)/tripwire/how-to-spot-a-rug/page.tsx",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/dropx",
    file: "src/app/(public)/dropx/page.tsx",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    path: "/pricing",
    file: "src/app/(public)/pricing/page.tsx",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  { path: "/support", file: "src/app/support/page.tsx", priority: 0.4, changeFrequency: "monthly" },
  { path: "/legal", file: "src/app/legal/page.tsx", priority: 0.2, changeFrequency: "yearly" },
  {
    path: "/terms",
    file: "src/app/(public)/terms/page.tsx",
    priority: 0.2,
    changeFrequency: "yearly",
  },
  {
    path: "/privacy",
    file: "src/app/(public)/privacy/page.tsx",
    priority: 0.2,
    changeFrequency: "yearly",
  },
  {
    path: "/refund",
    file: "src/app/(public)/refund/page.tsx",
    priority: 0.2,
    changeFrequency: "yearly",
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const cache = new Map<string, Date>();
  const edited = (file: string, fallback: string) => {
    const hit = cache.get(file);
    if (hit) return hit;
    const date = lastEdited(file, fallback);
    cache.set(file, date);
    return date;
  };

  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: page.path === "/" ? SITE_URL : `${SITE_URL}${page.path}`,
    lastModified: edited(page.file, "2026-12-04"),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  const articles: MetadataRoute.Sitemap = seoPages.filter((page) => !page.noindex).map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified: edited(page.sourceFile, page.updated),
    changeFrequency: page.minWords >= 1500 ? "weekly" : "monthly",
    priority: page.minWords >= 1500 ? 0.9 : 0.7,
  }));

  return [...staticEntries, ...articles];
}
