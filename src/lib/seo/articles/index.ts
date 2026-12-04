import { assertSeoPages } from "@/lib/seo/article";
import { affiliatePages } from "@/lib/seo/articles/affiliates";
import { botPages } from "@/lib/seo/articles/bot";
import { marketPages } from "@/lib/seo/articles/markets";
import { propPages } from "@/lib/seo/articles/prop";
import { sitePages } from "@/lib/seo/articles/site";
import { strategyPages } from "@/lib/seo/articles/strategies";

export const seoPages = assertSeoPages([
  ...botPages,
  ...affiliatePages,
  ...propPages,
  ...strategyPages,
  ...marketPages,
  ...sitePages,
]);

export function seoPageByPath(path: string) {
  return seoPages.find((page) => page.path === path);
}
