import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { Crumb } from "@/lib/seo/article";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

export function LegalDraft({
  title,
  crumbs,
  children,
}: {
  title: string;
  crumbs: Crumb[];
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <JsonLdScript data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-[#F3F5F7]">
        {title}
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
        {children}
      </div>
    </article>
  );
}
