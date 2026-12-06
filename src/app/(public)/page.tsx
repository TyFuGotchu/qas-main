import type { Metadata } from "next";
import Link from "next/link";
import { AccessCta } from "@/components/marketing/AccessCta";
import { WhopCommunitySection } from "@/components/marketing/WhopCommunitySection";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TrackedExternalLink } from "@/components/seo/TrackedExternalLink";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ACCESS_PRICE, HOME_H1, LEGAL_FOOTER } from "@/lib/site-ia";
import { WHOP_LINKS } from "@/lib/whop";

const TITLE = "Quicksilver | TradeLocker Trading Bot";
const DESCRIPTION =
  "Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot. 30-day and 12-month plans are on Whop.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/",
  keywords: [
    "TradeLocker trading bot",
    "Quicksilver Algo",
    "Quant Protocol",
    "TradeLocker bot",
  ],
});

const HUB = [
  {
    href: "/tradelocker-trading-bot",
    label: "TradeLocker algo trading bot: setup, instruments, and price",
  },
  {
    href: "/tradelocker-trading-bot/install",
    label: "How to install a bot in TradeLocker Studio",
  },
  { href: "/pricing", label: "Pricing for the bot, two mentorship sessions, and setup guidance" },
  { href: "/prop-firm-trading", label: "Automated trading on prop firm accounts" },
  { href: "/strategies", label: "SuperTrend, sessions, and level-based setups" },
  { href: "/markets", label: "NAS100, US30, gold, silver, USDCAD, and US Oil" },
  { href: "/academy", label: "Quicksilver Academy on Whop" },
  { href: "/affiliates", label: "Affiliate program: 30% recurring on Whop" },
] as const;

export default function LandingPage() {
  return (
    <>
      <JsonLdScript
        data={[
          websiteJsonLd({ description: DESCRIPTION }),
          organizationJsonLd(),
          catalogJsonLd(),
        ]}
      />
      <section className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/tripwire"
            className="inline-flex max-w-full items-center rounded-full border border-[#7FE7DC]/30 bg-[#141A24] px-3 py-1.5 text-sm leading-snug text-[#C9C2D6] transition-colors hover:text-[#7FE7DC]"
          >
            New: Tripwire, our free Base token safety scanner. Check before you buy.
          </Link>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
            Quicksilver Algo Systems
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
            {HOME_H1}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
            Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot.
            It runs in TradeLocker Desktop. Access is {ACCESS_PRICE} every 30 days.
            Twelve months is $1,499 as one payment, with no auto-renewal. Two private
            mentorship sessions are $179, paid once. Quant Protocol plus a one-hour
            setup and guidance session is $297 at checkout ($98 setup session plus your first $199 month), then {ACCESS_PRICE} every 30 days.
            Buy on Whop.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <AccessCta>Get Access — {ACCESS_PRICE}/month</AccessCta>
            <TrackedExternalLink
              href={WHOP_LINKS.propFirmProtocol}
              eventName="prop_firm_protocol_click"
              className="inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] px-5 text-sm text-[#C9C2D6] hover:text-[#7FE7DC]"
            >
              Get the free Prop Firm Protocol on Whop
            </TrackedExternalLink>
          </div>

          <section className="mt-16">
            <h2 className="text-xl font-semibold text-[#F3F5F7]">Start here</h2>
            <ul className="mt-4 space-y-2 text-base">
              {HUB.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[#7FE7DC] hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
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
