import { getProjects } from "@/config/projects";
import { routedSeoPages } from "@/lib/seo/articles";
import { lastEdited } from "@/lib/seo/last-modified";
import { canonicalUrl } from "@/lib/seo/metadata";
import { sitemapAgents } from "@/lib/valid8/queries";

export const SITEMAP_CHUNK = 5000;

export interface SitemapEntry {
  loc: string;
  lastmod: string;
}

const STATIC_PAGES: { path: string; file: string; fallback: string }[] = [
  { path: "/", file: "src/app/(public)/page.tsx", fallback: "2026-12-11" },
  { path: "/tripwire", file: "src/app/(public)/tripwire/page.tsx", fallback: "2026-12-11" },
  { path: "/tripwire/how-to-spot-a-rug", file: "src/app/(public)/tripwire/how-to-spot-a-rug/page.tsx", fallback: "2026-12-04" },
  { path: "/academy", file: "src/app/(public)/academy/page.tsx", fallback: "2026-12-11" },
  { path: "/briefs", file: "src/app/(public)/briefs/page.tsx", fallback: "2026-12-11" },
  { path: "/glossary", file: "src/app/(public)/glossary/page.tsx", fallback: "2026-12-11" },
  { path: "/faq", file: "src/app/(public)/faq/page.tsx", fallback: "2026-12-11" },
  { path: "/about", file: "src/app/(public)/about/page.tsx", fallback: "2026-12-11" },
  { path: "/support", file: "src/app/support/page.tsx", fallback: "2026-12-11" },
  { path: "/legal", file: "src/app/legal/page.tsx", fallback: "2026-12-11" },
  { path: "/terms", file: "src/app/(public)/terms/page.tsx", fallback: "2026-12-11" },
  { path: "/privacy", file: "src/app/(public)/privacy/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8", file: "src/app/(public)/valid8/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/agents", file: "src/app/(public)/valid8/agents/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/leaderboard", file: "src/app/(public)/valid8/leaderboard/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/founding", file: "src/app/(public)/valid8/founding/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/methodology", file: "src/app/(public)/valid8/methodology/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/docs", file: "src/app/(public)/valid8/docs/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/mcp", file: "src/app/(public)/valid8/mcp/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/token", file: "src/app/(public)/valid8/token/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/waitlist", file: "src/app/(public)/valid8/waitlist/page.tsx", fallback: "2026-12-11" },
  { path: "/valid8/alerts", file: "src/app/(public)/valid8/alerts/page.tsx", fallback: "2026-12-11" },
];

function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function collectSitemapEntries(): Promise<SitemapEntry[]> {
  const seen = new Set<string>();
  const entries: SitemapEntry[] = [];
  const add = (path: string, lastmod: string) => {
    const loc = canonicalUrl(path);
    if (seen.has(loc)) return;
    seen.add(loc);
    entries.push({ loc, lastmod });
  };

  for (const page of STATIC_PAGES) {
    add(page.path, day(lastEdited(page.file, page.fallback)));
  }

  for (const project of getProjects()) {
    add(project.href, "2026-12-11");
    if (project.slug === "valid8") add("/valid8/token", "2026-12-11");
  }

  for (const page of routedSeoPages) {
    if (page.noindex) continue;
    add(page.path, day(lastEdited(page.sourceFile, page.updated)));
  }

  try {
    const agents = await sitemapAgents();
    for (const agent of agents) {
      const lastmod = agent.last_probed_at
        ? day(new Date(agent.last_probed_at * 1000))
        : "2026-12-11";
      add(`/valid8/agents/${agent.agent_id}`, lastmod);
    }
  } catch {
    // Keep the public routes if the index is unreachable.
  }

  return entries;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function urlsetXml(entries: SitemapEntry[]): string {
  const body = entries
    .map(
      (entry) =>
        `  <url><loc>${escapeXml(entry.loc)}</loc><lastmod>${entry.lastmod}</lastmod></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function sitemapIndexXml(parts: number): string {
  const body = Array.from({ length: parts }, (_, index) => {
    const loc = canonicalUrl(`/sitemap/${index}`);
    return `  <sitemap><loc>${escapeXml(loc)}</loc></sitemap>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}
