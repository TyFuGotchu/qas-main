import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { ACCESS_PRICE, LEGAL_FOOTER } from "@/lib/site-ia";

const TITLE = "Quicksilver Quant Protocol | TradeLocker Automated Trading Bot";
const DESCRIPTION =
  "Quicksilver Quant Protocol is the automated bot for TradeLocker. TradeLocker automated trading for $199 per month. More bots are included as they are released.";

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
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Bot", path: "/bot" },
        ])}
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
        <div className="mt-8">
          <AccessCta />
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-semibold text-[#F3F5F7]">What you get</h2>
          <ul className="mt-4 space-y-3 text-base text-[#C9C2D6]">
            <li>The Quicksilver Quant Protocol bot on TradeLocker</li>
            <li>Full access for {ACCESS_PRICE} per month</li>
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
              Pricing is {ACCESS_PRICE} per month
            </Link>
          </p>
        </section>

        <p className="mt-12 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
          {LEGAL_FOOTER}
        </p>
      </article>
    </>
  );
}
