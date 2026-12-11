import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/seo/metadata";

const SITE_URL = SITE_ORIGIN;

/**
 * Keep crawl rules simple. Explicit Allow lists without a root allow can confuse
 * some bots; default-allow + targeted disallow is the standard SEO pattern.
 */
/**
 * Block private app areas only. Do not disallow URLs that should be seen as
 * 301 or 410. Google has to crawl those to drop them or follow the redirect.
 */
const DISALLOW = ["/api/", "/admin", "/admin/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: DISALLOW,
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/icon.png", "/apple-icon.png", "/"],
        disallow: DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL.replace(/^https?:\/\//, ""),
  };
}
