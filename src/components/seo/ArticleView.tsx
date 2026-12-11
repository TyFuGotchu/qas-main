import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { RichText } from "@/components/seo/RichText";
import { TrackedExternalLink } from "@/components/seo/TrackedExternalLink";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { SeoCta, SeoPage } from "@/lib/seo/article";
import {
  academyCourseJsonLd,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  quantProtocolSoftwareJsonLd,
  webPageJsonLd,
} from "@/lib/seo/json-ld";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import { WHOP_LINKS } from "@/lib/whop";

const BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

const CTA: Record<
  SeoCta,
  { href: string; label: string; event: "whop_store_click" | "affiliate_link_click" | "prop_firm_protocol_click" }
> = {
  store: {
    href: WHOP_LINKS.quantMonthly,
    label: "Get Quant Protocol on Whop",
    event: "whop_store_click",
  },
  prop: {
    href: WHOP_LINKS.propFirmProtocol,
    label: "Get the free Prop Firm Protocol on Whop",
    event: "prop_firm_protocol_click",
  },
  affiliate: {
    href: WHOP_LINKS.affiliate,
    label: "Become a Quicksilver affiliate on Whop — earn 30% recurring",
    event: "affiliate_link_click",
  },
  mentorship: {
    href: WHOP_LINKS.mentorship,
    label: "Buy 2 mentorship sessions on Whop — $179",
    event: "whop_store_click",
  },
  custom: {
    href: "/custom-bots#inquiry",
    label: "Describe the bot you want built",
    event: "whop_store_click",
  },
};

export function ArticleView({ page }: { page: SeoPage }) {
  const cta = CTA[page.cta];
  const schema = [
    breadcrumbJsonLd(page.crumbs),
    page.kind === "software" ? quantProtocolSoftwareJsonLd() : null,
    page.kind === "course" ? academyCourseJsonLd() : null,
    page.kind === "article" || page.kind === "software" || page.kind === "course"
      ? articleJsonLd({
          title: page.h1,
          description: page.description,
          path: page.path,
          dateModified: page.updated,
        })
      : null,
    page.kind === "collection"
      ? webPageJsonLd({
          title: page.h1,
          description: page.description,
          path: page.path,
          dateModified: page.updated,
          type: "CollectionPage",
        })
      : null,
    page.kind === "service" || page.kind === "faq"
      ? webPageJsonLd({
          title: page.h1,
          description: page.description,
          path: page.path,
          dateModified: page.updated,
        })
      : null,
    page.faqs && page.faqs.length > 0 ? faqJsonLd(page.faqs) : null,
  ].filter(Boolean);

  return (
    <>
      <JsonLdScript data={schema} />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Breadcrumbs items={page.crumbs} />
        <h1 className="text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          {page.h1}
        </h1>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-[#C9C2D6]">
          {page.intro.map((paragraph, index) => (
            <p key={`${page.path}-intro-${index}`}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>

        {page.sections.map((section) => (
          <section key={section.id} className="mt-12" aria-labelledby={section.id}>
            <h2 id={section.id} className="text-2xl font-semibold text-[#F3F5F7]">
              {section.heading}
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
              {section.paragraphs.map((paragraph, index) => (
                <p key={`${section.id}-p-${index}`}>
                  <RichText text={paragraph} />
                </p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-[#C9C2D6]">
                {section.bullets.map((item, index) => (
                  <li key={`${section.id}-b-${index}`}>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {page.links.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-2xl font-semibold text-[#F3F5F7]">Keep reading</h2>
            <ul className="mt-4 space-y-2 text-base">
              {page.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#7FE7DC] hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {page.faqs && page.faqs.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-2xl font-semibold text-[#F3F5F7]">Questions</h2>
            <div className="mt-4 space-y-6">
              {page.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="text-lg font-semibold text-[#F3F5F7]">{faq.question}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#C9C2D6]">
                    <RichText text={faq.answer} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {page.cta === "custom" ? (
            <Link href={cta.href} className={BUTTON}>
              {cta.label}
            </Link>
          ) : (
            <TrackedExternalLink href={cta.href} eventName={cta.event} className={BUTTON}>
              {cta.label}
            </TrackedExternalLink>
          )}
          {page.cta !== "prop" ? (
            <TrackedExternalLink
              href={WHOP_LINKS.propFirmProtocol}
              eventName="prop_firm_protocol_click"
              className={BUTTON}
            >
              Get the free Prop Firm Protocol on Whop
            </TrackedExternalLink>
          ) : null}
        </div>

        {page.showAffiliateLink ? (
          <p className="mt-6 text-sm text-[#9AA3B2]">
            <a href={WHOP_LINKS.affiliate} className="text-[#7FE7DC] hover:underline" target="_blank" rel="noopener noreferrer">
              Earn 30% recurring as an affiliate
            </a>
          </p>
        ) : null}

        <p className="mt-10 text-sm leading-relaxed text-[#9AA3B2]">{LEGAL_FOOTER}</p>
      </article>
    </>
  );
}
