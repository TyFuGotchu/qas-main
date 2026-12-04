export type Crumb = { name: string; path: string };

export type SeoKind =
  | "article"
  | "software"
  | "course"
  | "faq"
  | "service"
  | "collection";

export type SeoCta = "store" | "prop" | "affiliate" | "mentorship" | "custom";

export type SeoPage = {
  path: string;
  title: string;
  description: string;
  keyword: string;
  /** Editorial date used only if git history and mtime are both unavailable. */
  updated: string;
  sourceFile: string;
  h1: string;
  kind: SeoKind;
  crumbs: Crumb[];
  intro: string[];
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  faqs?: { question: string; answer: string }[];
  links: { href: string; label: string }[];
  cta: SeoCta;
  /** Secondary footer link on the bot pillar, academy, and similar hubs. */
  showAffiliateLink?: boolean;
  /** Reachable, but left out of the sitemap and llms.txt. */
  noindex?: boolean;
  minWords: number;
};

export function assertSeoPages(pages: SeoPage[]): SeoPage[] {
  const titles = new Set<string>();
  const paths = new Set<string>();
  const errors: string[] = [];
  for (const page of pages) {
    if (page.title.length > 60) {
      errors.push(`${page.path} title is ${page.title.length} characters`);
    }
    if (page.description.length > 155 || page.description.length < 50) {
      errors.push(`${page.path} description is ${page.description.length} characters`);
    }
    if (titles.has(page.title)) {
      errors.push(`Duplicate title: ${page.title}`);
    }
    if (paths.has(page.path)) {
      errors.push(`Duplicate path: ${page.path}`);
    }
    titles.add(page.title);
    paths.add(page.path);
    if (!page.path.startsWith("/")) {
      errors.push(`Path must start with /: ${page.path}`);
    }
    const words = pageWords(page);
    if (words < page.minWords) {
      errors.push(`${page.path} has ${words} words, needs ${page.minWords}`);
    }
  }
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  return pages;
}

export function pageWords(page: SeoPage): number {
  const chunks = [
    page.h1,
    ...page.intro,
    ...page.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []),
    ]),
    ...(page.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ...page.links.map((link) => link.label),
  ];
  return chunks.join(" ").split(/\s+/).filter(Boolean).length;
}
