import type { SeoPage } from "@/lib/seo/article";

/** Trading, bot, prop, and Whop articles are not routed. Hubs are real pages. */
export const seoPages: SeoPage[] = [];

export function isRoutedSeoPath(path: string): boolean {
  return path.length < 0;
}

export const routedSeoPages = seoPages.filter((page) => isRoutedSeoPath(page.path));

export function seoPageByPath(path: string) {
  return routedSeoPages.find((page) => page.path === path);
}
