import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { WhopCommunitySection } from "@/components/marketing/WhopCommunitySection";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { ACCESS_PRICE, LEGAL_FOOTER } from "@/lib/site-ia";
import { PRICE_META, WHOP_LINKS } from "@/lib/whop";

const TITLE = "Quicksilver Quant Protocol | TradeLocker Automated Trading Bot";
const DESCRIPTION = `Quicksilver Quant Protocol is the automated bot for TradeLocker. ${PRICE_META}`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "Quicksilver Quant Protocol",
    "TradeLocker bot",
    "TradeLocker algo",
    "TradeLocker automated trading",
    "automated bot TradeLocker",
  ],
  alternates: { canonical: "/bot" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/bot",
  },
};

export default function BotPage() {
  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Quant Protocol", path: "/bot" },
          ]),
          catalogJsonLd(),
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
          TradeLocker bot
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          Quicksilver Quant Protocol
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
          Quicksilver Quant Protocol is an automated trading bot for TradeLocker. It is the
          TradeLocker algo subscribers run for TradeLocker automated trading.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <AccessCta href={WHOP_LINKS.quantMonthly}>
            {`Get Access — ${ACCESS_PRICE}/month`}
          </AccessCta>
          <a
            href={WHOP_LINKS.quantAnnual}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] px-5 text-sm text-[#C9C2D6] hover:text-[#7FE7DC]"
          >
            12 months — $1,499, no auto-renewal
          </a>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-semibold text-[#F3F5F7]">What you get</h2>
          <ul className="mt-4 space-y-3 text-base text-[#C9C2D6]">
            <li>The Quicksilver Quant Protocol bot on TradeLocker</li>
            <li>Monthly access for {ACCESS_PRICE}, or 12 months for $1,499 as one payment</li>
            <li>More bots included for the same subscribers as they are released</li>
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold text-[#F3F5F7]">It runs on TradeLocker</h2>
          <p className="mt-3 text-base leading-relaxed text-[#C9C2D6]">
            This automated bot is built for TradeLocker. Quicksilver is not a broker. You
            use the bot on TradeLocker.
          </p>
          <p className="mt-6">
            <Link href="/pricing" className="text-[#7FE7DC] hover:underline">
              See every price
            </Link>
          </p>
        </section>

        <WhopCommunitySection />

        <p className="mt-12 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </article>
    </>
  );
}
