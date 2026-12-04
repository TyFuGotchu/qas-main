import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { WhopCommunitySection } from "@/components/marketing/WhopCommunitySection";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { organizationJsonLd, websiteJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { ACCESS_PRICE, HOME_H1, LEGAL_FOOTER } from "@/lib/site-ia";
import { PRICE_META, WHOP_LINKS } from "@/lib/whop";

const TITLE = "TradeLocker Bot | Quicksilver Quant Protocol Automated Trading";
const DESCRIPTION = `Quicksilver Quant Protocol is an automated trading bot for TradeLocker. ${PRICE_META}`;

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
          catalogJsonLd(),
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
            Quicksilver Quant Protocol is a TradeLocker bot. Monthly access is{" "}
            {ACCESS_PRICE}. Twelve months is $1,499 as one payment, with no
            auto-renewal. Buy on Whop.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <AccessCta>Get Access — {ACCESS_PRICE}/month</AccessCta>
            <a
              href={WHOP_LINKS.propFirmProtocol}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] px-5 text-sm text-[#C9C2D6] hover:text-[#7FE7DC]"
            >
              Get the free Prop Firm Protocol on Whop
            </a>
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
                Pricing
              </Link>
            </p>
          </section>

          <WhopCommunitySection />

          <p className="mt-10 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
            {LEGAL_FOOTER}
          </p>
        </div>
      </section>
    </>
  );
}
