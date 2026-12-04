import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";
import { WHOP_LINKS } from "@/lib/whop";

const TITLE = "Refund Policy | Quicksilver Algo";
const DESCRIPTION =
  "Quicksilver purchases and billing are handled through Whop. This site does not charge cards.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/refund",
});

export default function RefundPage() {
  return (
    <LegalDraft
      title="Refund Policy"
      showBanner={false}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Refunds", path: "/refund" },
      ]}
    >
      <p>Last updated December 4, 2026.</p>
      <p>
        Quicksilver Algo Systems sells education and software. It is not
        financial advice. Trading carries substantial risk. Results are not
        guaranteed, and a refund is not a trading result.
      </p>
      <p>
        Purchases and billing are handled through Whop, not through this
        website. This site does not charge cards and cannot refund a card
        payment directly. Refund requests for a Whop purchase follow the terms
        shown at Whop checkout and Whop&apos;s billing tools.
      </p>
      <p>
        Open the store at{" "}
        <a
          href={WHOP_LINKS.store}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#7FE7DC] hover:underline"
        >
          {WHOP_LINKS.store}
        </a>{" "}
        to manage a purchase. You can also email{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
          {SUPPORT_EMAIL}
        </a>{" "}
        with the email on the order and we will point you to the Whop receipt.
      </p>
      <p>
        Quant Protocol 12 months is one payment and does not auto-renew. Quant
        Protocol at $199 renews every 30 days until you cancel on Whop.
        1-on-1 Trading Mentorship is $179 once for two sessions and does not
        renew. Quant Protocol + Setup &amp; Guidance Session is $297 at checkout
        ($98 setup session plus your first $199 month), then $199 every 30 days
        until you cancel on Whop. The Prop Firm Protocol is
        free. Custom bot builds are quoted from the inquiry form and are not
        charged on this site.
      </p>
      <p>
        See also{" "}
        <Link href="/terms" className="text-[#7FE7DC] hover:underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-[#7FE7DC] hover:underline">
          Privacy
        </Link>
        .
      </p>
    </LegalDraft>
  );
}
