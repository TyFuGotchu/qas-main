import { assertSeoPages } from "@/lib/seo/article";
import { affiliatePages } from "@/lib/seo/articles/affiliates";
import { botPages } from "@/lib/seo/articles/bot";
import { marketPages } from "@/lib/seo/articles/markets";
import { propPages } from "@/lib/seo/articles/prop";
import { sitePages } from "@/lib/seo/articles/site";
import { strategyPages } from "@/lib/seo/articles/strategies";
import { FEATURE_AFFILIATES } from "@/config/site";

export const seoPages = assertSeoPages([
  ...botPages,
  ...affiliatePages,
  ...propPages,
  ...strategyPages,
  ...marketPages,
  ...sitePages,
]);

const REMOVED_PREFIXES = ["/prop-firm-trading", "/strategies", "/markets"];

/** Pages that still render. Removed hubs stay in source and are not routed. */
export function isRoutedSeoPath(path: string): boolean {
  if (REMOVED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return false;
  if (!FEATURE_AFFILIATES && (path === "/affiliates" || path.startsWith("/affiliates/"))) return false;
  return true;
}

export const routedSeoPages = seoPages.filter((page) => isRoutedSeoPath(page.path));

export function seoPageByPath(path: string) {
  return routedSeoPages.find((page) => page.path === path);
}
