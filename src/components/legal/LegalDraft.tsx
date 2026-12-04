import type { ReactNode } from "react";

export function LegalDraft({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="rounded-[12px] border border-amber-300/40 bg-amber-300/10 px-4 py-3 text-sm leading-relaxed text-amber-100">
        DRAFT FOR OWNER REVIEW. This is working SaaS and trading-software
        language, not a signed legal opinion. Read it and edit it before
        treating it as final.
      </p>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-[#F3F5F7]">
        {title}
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
        {children}
      </div>
    </article>
  );
}
