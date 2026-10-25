import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { ACCESS_CHECKOUT_URL, ACCESS_PRICE, LEGAL_FOOTER } from "@/lib/site-ia";

const TITLE = "TradeLocker Bot Pricing | $199 per Month";
const DESCRIPTION =
  "One price for the Quicksilver Quant Protocol TradeLocker bot: $199 per month. Access includes future bots as they are released.";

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
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: "Quicksilver Quant Protocol",
            description:
              "Access to the Quicksilver Quant Protocol bot on TradeLocker, plus future bots as they are released.",
            offers: {
              "@type": "Offer",
              price: "199",
              priceCurrency: "USD",
              url: ACCESS_CHECKOUT_URL,
              availability: "https://schema.org/InStock",
            },
          },
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
          Pricing
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          {ACCESS_PRICE} per month
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
          One price for full access to the Quicksilver Quant Protocol bot on TradeLocker.
        </p>

        <section className="mt-10 rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
          <h2 className="text-xl font-semibold text-[#F3F5F7]">What is included</h2>
          <ul className="mt-4 space-y-3 text-base text-[#C9C2D6]">
            <li>Access to the Quicksilver Quant Protocol bot on TradeLocker</li>
            <li>Future bots as they are released, for the same subscribers</li>
          </ul>
          <div className="mt-8">
            <AccessCta>Get Access</AccessCta>
          </div>
        </section>

        <p className="mt-8 text-sm text-[#9AA3B2]">
          See the{" "}
          <Link href="/bot" className="text-[#7FE7DC] hover:underline">
            TradeLocker bot
          </Link>
          , or go back <Link href="/" className="text-[#7FE7DC] hover:underline">home</Link>.
        </p>
        <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </article>
    </>
  );
}
