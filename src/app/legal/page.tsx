import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ACCESS_PRICE, LEGAL_FOOTER } from "@/lib/site-ia";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";

const TITLE = "Legal | Quicksilver Algo";
const DESCRIPTION =
  "Quicksilver Quant Protocol is educational software for TradeLocker. High risk. No guarantees of profit. Quicksilver is not a broker or prop firm.";
const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Legal", path: "/legal" },
];

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/legal",
});

export default function LegalPage() {
  return (
    <article>
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">Legal</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7]">Legal</h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
        <p>{LEGAL_FOOTER}</p>
        <p>
          Quicksilver Algo Systems provides the Quicksilver Quant Protocol automated trading
          bot for TradeLocker. Monthly access is {ACCESS_PRICE}. Twelve months is $1,499
          as one payment with no auto-renewal. Purchases and billing are handled through
          Whop. The subscription also includes future bots as they are released.
        </p>
        <p>
          This software is for education. It is not investment advice, a signal service, or
          a promise of profit. Trading can lose money. You can lose some or all of the money
          in the account you connect.
        </p>
        <p>
          Quicksilver is not a broker and not a prop firm. Quicksilver does not hold customer
          trading funds, open brokerage accounts, or pay trading profits. TradeLocker and
          your broker set their own rules and fees.
        </p>
        <p>
          Questions:{" "}
          <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
            {SUPPORT_EMAIL}
          </a>
          . See also the{" "}
          <Link href="/tradelocker-trading-bot" className="text-[#7FE7DC] hover:underline">
            TradeLocker trading bot
          </Link>{" "}
          and{" "}
          <Link href="/pricing" className="text-[#7FE7DC] hover:underline">
            pricing
          </Link>
          ,{" "}
          <Link href="/terms" className="text-[#7FE7DC] hover:underline">
            terms
          </Link>
          ,{" "}
          <Link href="/privacy" className="text-[#7FE7DC] hover:underline">
            privacy
          </Link>
          , and{" "}
          <Link href="/refund" className="text-[#7FE7DC] hover:underline">
            refunds
          </Link>
          .
        </p>
      </div>
    </article>
  );
}
