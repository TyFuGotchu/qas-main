import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { organizationJsonLd, websiteJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { ACCESS_CHECKOUT_URL, ACCESS_PRICE, HOME_H1, LEGAL_FOOTER } from "@/lib/site-ia";

const TITLE = "TradeLocker Bot | Quicksilver Quant Protocol Automated Trading";
const DESCRIPTION =
  "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Full access is $199 per month. More bots are included for the same subscribers as they are released.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "TradeLocker bot",
    "TradeLocker automated trading",
    "TradeLocker algo",
    "Quicksilver Quant Protocol",
    "automated bot TradeLocker",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
  },
};

export default function LandingPage() {
  return (
    <>
      <JsonLdScript
        data={[
          websiteJsonLd({ description: DESCRIPTION }),
          organizationJsonLd(),
          breadcrumbJsonLd([{ name: "Home", path: "/" }]),
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: "Quicksilver Quant Protocol",
            description:
              "Automated trading bot for TradeLocker. Full access is $199 per month, including future bots as they are released.",
            brand: {
              "@type": "Brand",
              name: "Quicksilver Algo",
            },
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
      <section className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
            Quicksilver Quant Protocol
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
            {HOME_H1}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
            Quicksilver Quant Protocol is a TradeLocker bot. You get automated trading on
            TradeLocker for {ACCESS_PRICE} a month.
          </p>
          <div className="mt-8">
            <AccessCta>Get Access</AccessCta>
          </div>

          <section className="mt-16 rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
            <h2 className="text-xl font-semibold text-[#F3F5F7]">Available on TradeLocker</h2>
            <p className="mt-3 text-base leading-relaxed text-[#C9C2D6]">
              The Quicksilver Quant Protocol bot runs on TradeLocker. This is TradeLocker
              automated trading: one algo, on TradeLocker, for subscribers.
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#C9C2D6]">
              More bots are being built and will be included for the same subscribers.
            </p>
            <p className="mt-6 text-sm text-[#9AA3B2]">
              <Link href="/bot" className="text-[#7FE7DC] hover:underline">
                See the TradeLocker bot
              </Link>
              {" · "}
              <Link href="/pricing" className="text-[#7FE7DC] hover:underline">
                {ACCESS_PRICE} per month
              </Link>
            </p>
          </section>

          <p className="mt-10 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
            {LEGAL_FOOTER}
          </p>
        </div>
      </section>
    </>
  );
}
