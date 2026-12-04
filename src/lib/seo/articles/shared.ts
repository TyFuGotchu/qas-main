import type { Crumb } from "@/lib/seo/article";

export const UPDATED = "2026-12-04";
export const HOME: Crumb = { name: "Home", path: "/" };

export function crumbs(...items: Crumb[]): Crumb[] {
  return [HOME, ...items];
}
