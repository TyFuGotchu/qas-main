import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";

const DESCRIPTION =
  "Terms for Quicksilver software and data tools on Base. Not financial advice. Quicksilver is not a broker, exchange or investment adviser.";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service | Quicksilver",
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
      <p>Last updated December 11, 2026.</p>
      <p>
        Quicksilver builds software and data tools, including Valid8 agent health scores, Tripwire token scans, and pages about the $VLD8 token on Base. The tools read public onchain data and public endpoints. They are not a broker, an exchange, or an investment adviser.
      </p>
      <p>
        Nothing on this site is financial, investment, or tax advice. Crypto assets are volatile and can lose value. You can lose what you commit to a token, an agent, or a transaction. A score, a scan, or a countdown is not a promise of profit.
      </p>
      <p>
        Valid8 scores are automated technical checks. They are not an audit, an endorsement, or a statement about an agent owner. Tripwire scans are filters built on third-party and onchain data. A clean reading is not a safety guarantee. Quicksilver does not custody tokens and does not hold customer funds.
      </p>
      <p>
        You may not misuse the site, scrape it in a way that degrades the service, or present Quicksilver as a promise of profit. We may suspend access that breaks these terms or the law.
      </p>
      <p>
        Questions:{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
          {SUPPORT_EMAIL}
        </a>
        . See also{" "}
        <Link href="/privacy" className="text-[#7FE7DC] hover:underline">Privacy</Link>
        {" "}and{" "}
        <Link href="/legal" className="text-[#7FE7DC] hover:underline">Legal</Link>.
      </p>
    </LegalDraft>
  );
}
