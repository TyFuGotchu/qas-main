import { collectSitemapEntries, SITEMAP_CHUNK, urlsetXml } from "@/lib/seo/sitemap-data";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 0) {
    return new Response("Not found", { status: 404 });
  }
  const entries = await collectSitemapEntries();
  const parts = Math.max(1, Math.ceil(entries.length / SITEMAP_CHUNK));
  if (entries.length <= SITEMAP_CHUNK || id >= parts) {
    return new Response("Not found", { status: 404 });
  }
  const xml = urlsetXml(entries.slice(id * SITEMAP_CHUNK, (id + 1) * SITEMAP_CHUNK));
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
