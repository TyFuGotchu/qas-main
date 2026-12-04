import type { Metadata } from "next";
import Link from "next/link";
import { CustomBotInquiryForm } from "@/components/marketing/CustomBotInquiryForm";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import { PRICE_META, PRICES, WHOP_LINKS } from "@/lib/whop";

const TITLE = "Pricing | Quicksilver Quant Protocol";
const DESCRIPTION = PRICE_META;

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

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "TradeLocker bot",
    "Quicksilver Quant Protocol",
    "TradeLocker automated trading",
    "TradeLocker algo",
  ],
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
          ]),
          catalogJsonLd(),
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
          Pricing
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          Pricing
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
          Paid plans open the Whop store. Billing is handled on Whop.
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
              <a
                href={offer.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-11 items-center text-sm text-[#7FE7DC] hover:underline"
              >
                {offer.amount === 0
                  ? "Get the free Prop Firm Protocol on Whop"
                  : "Buy on Whop"}
              </a>
            </section>
          ))}

          <section className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
            <h2 className="text-xl font-semibold text-[#F3F5F7]">{PRICES.customBot.name}</h2>
            <CustomBotInquiryForm />
          </section>
        </div>

        <p className="mt-8 text-sm text-[#9AA3B2]">
          <Link href="/bot" className="text-[#7FE7DC] hover:underline">
            TradeLocker bot
          </Link>
          {" · "}
          <Link href="/" className="text-[#7FE7DC] hover:underline">
            Home
          </Link>
        </p>
        <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </article>
    </>
  );
}
