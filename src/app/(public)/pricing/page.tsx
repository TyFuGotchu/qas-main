import type { Metadata } from "next";
import Link from "next/link";
import { CustomBotInquiryForm } from "@/components/marketing/CustomBotInquiryForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TrackedExternalLink } from "@/components/seo/TrackedExternalLink";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import { PRICES, WHOP_LINKS } from "@/lib/whop";

const TITLE = "Pricing | Quicksilver Quant Protocol";
const DESCRIPTION =
  "Quant Protocol is $199/30 days or $1,499 for 12 months. Two mentorship sessions are $179. Setup is $297 at checkout ($98 + first $199), then $199/30 days.";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Pricing", path: "/pricing" },
];

const OFFERS = [
  {
    ...PRICES.quantMonthly,
    href: WHOP_LINKS.quantMonthly,
    checkout: true,
  },
  {
    ...PRICES.quantAnnual,
    href: WHOP_LINKS.quantAnnual,
    checkout: true,
  },
  {
    ...PRICES.mentorship,
    href: WHOP_LINKS.mentorship,
    checkout: true,
  },
  {
    ...PRICES.bundle,
    href: WHOP_LINKS.bundle,
    checkout: true,
  },
  {
    ...PRICES.propFirmProtocol,
    href: WHOP_LINKS.propFirmProtocol,
    checkout: true,
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/pricing",
  keywords: ["TradeLocker bot pricing", "Quant Protocol", "Whop"],
});

export default function PricingPage() {
  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd(CRUMBS),
          catalogJsonLd(),
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Breadcrumbs items={CRUMBS} />
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
          Pricing
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          Pricing
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
          Paid plans open Whop. Billing, including the $199 renewal every 30 days, is handled on Whop. Mentorship is a one-time purchase.
        </p>

        <div className="mt-10 space-y-4">
          {OFFERS.map((offer) => (
            <section
              key={offer.name}
              className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6"
            >
              <h2 className="text-xl font-semibold text-[#F3F5F7]">{offer.name}</h2>
              <p className="mt-2 text-2xl text-[#F3F5F7]">{offer.display}</p>
              <p className="mt-2 text-sm text-[#C9C2D6]">{offer.cadence}</p>
              <TrackedExternalLink
                href={offer.href}
                eventName={offer.amount === 0 ? "prop_firm_protocol_click" : "whop_store_click"}
                className="mt-5 inline-flex h-11 items-center text-sm text-[#7FE7DC] hover:underline"
              >
                {offer.amount === 0
                  ? "Get the free Prop Firm Protocol on Whop"
                  : "Buy on Whop"}
              </TrackedExternalLink>
            </section>
          ))}

          <section className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
            <h2 className="text-xl font-semibold text-[#F3F5F7]">{PRICES.customBot.name}</h2>
            <CustomBotInquiryForm />
          </section>
        </div>

        <p className="mt-8 text-sm text-[#9AA3B2]">
          <Link href="/tradelocker-trading-bot" className="text-[#7FE7DC] hover:underline">
            TradeLocker algo trading bot
          </Link>
          {" · "}
          <a href={WHOP_LINKS.affiliate} className="text-[#7FE7DC] hover:underline" target="_blank" rel="noopener noreferrer">
            Earn 30% recurring as an affiliate
          </a>
        </p>
        <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </article>
    </>
  );
}
