import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";
import { WHOP_LINKS } from "@/lib/whop";

const TITLE = "Terms of Service | Quicksilver Algo";
const DESCRIPTION =
  "Quicksilver Algo terms. Education and software only. Not financial advice. Purchases and billing are handled through Whop.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalDraft
      title="Terms of Service"
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Terms", path: "/terms" },
      ]}
    >
      <p>Last updated December 4, 2026. Draft for owner review.</p>
      <p>
        Quicksilver Algo Systems provides education and software, including the
        Quicksilver Quant Protocol bot for TradeLocker. The software is a tool.
        It is not a broker, a prop firm, an investment adviser, or a signal
        service.
      </p>
      <p>
        Nothing on this site is financial, investment, tax, or trading advice.
        You are responsible for your own decisions. Trading carries substantial
        risk, and you can lose some or all of the money in an account you
        connect. Past performance and examples are not future results. Results
        are not guaranteed.
      </p>
      <p>
        Purchases and billing are handled through Whop, not through this
        website. The store is{" "}
        <a
          href={WHOP_LINKS.store}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#7FE7DC] hover:underline"
        >
          {WHOP_LINKS.store}
        </a>
        . Whop&apos;s checkout terms apply to payment, renewal, and cancellation
        for products sold there. Quant Protocol 12 months is one payment and
        does not auto-renew. Custom bot builds are quotes from an inquiry form
        and are not a checkout on this site.
      </p>
      <p>
        An account on quicksilveralgo.com is separate from a Whop membership.
        Existing accounts on this site stay as they are. Community access,
        courses, and briefs are on Whop.
      </p>
      <p>
        You may not misuse the software, resell access, or present Quicksilver
        as a promise of profit. We may suspend site access that breaks these
        terms or the law.
      </p>
      <p>
        Questions:{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
          {SUPPORT_EMAIL}
        </a>
        . See also{" "}
        <Link href="/privacy" className="text-[#7FE7DC] hover:underline">
          Privacy
        </Link>{" "}
        and{" "}
        <Link href="/refund" className="text-[#7FE7DC] hover:underline">
          Refunds
        </Link>
        .
      </p>
      <h2>DRAFT - needs review. Valid8</h2>
      <p>
        DRAFT - needs review. Valid8 scores are automated technical checks of
        agent endpoints. They are not an audit, an endorsement, or a statement
        about an agent owner. Quicksilver does not custody tokens. VLD8, when it
        exists, is access, burn, and status only. A validation credit stored by
        the site is an off-chain counter. It is not transferable and it is not
        redeemable for cash.
      </p>
    </LegalDraft>
  );
}
