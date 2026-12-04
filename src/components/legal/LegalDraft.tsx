import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { Crumb } from "@/lib/seo/article";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

export function LegalDraft({
  title,
  crumbs,
  children,
  showBanner = true,
}: {
  title: string;
  crumbs: Crumb[];
  children: ReactNode;
  showBanner?: boolean;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <JsonLdScript data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      {showBanner ? (
        <p className="rounded-[12px] border border-amber-300/40 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
          DRAFT FOR OWNER REVIEW. This is working SaaS and trading-software
          language, not a signed legal opinion. Read it and edit it before
          treating it as final.
        </p>
      ) : null}
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-[#F3F5F7]">
        {title}
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
        {children}
      </div>
    </article>
  );
}
