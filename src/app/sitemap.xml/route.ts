import { collectSitemapEntries, SITEMAP_CHUNK, sitemapIndexXml, urlsetXml } from "@/lib/seo/sitemap-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await collectSitemapEntries();
  const xml = entries.length > SITEMAP_CHUNK ? sitemapIndexXml(Math.ceil(entries.length / SITEMAP_CHUNK)) : urlsetXml(entries);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
