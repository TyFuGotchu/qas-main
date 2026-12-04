import type { ReactNode } from "react";
import { TrackedExternalLink } from "@/components/seo/TrackedExternalLink";
import { WHOP_LINKS } from "@/lib/whop";
import { ACCESS_PRICE } from "@/lib/site-ia";

const CLASS_NAME =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

export function AccessCta({
  children = `Start for ${ACCESS_PRICE}/month`,
  href = WHOP_LINKS.quantMonthly,
}: {
  children?: ReactNode;
  href?: string;
}) {
  return (
    <TrackedExternalLink href={href} eventName="whop_store_click" className={CLASS_NAME}>
      {children}
    </TrackedExternalLink>
  );
}
