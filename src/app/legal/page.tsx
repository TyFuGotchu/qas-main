import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";

const DESCRIPTION =
  "Quicksilver builds software and data tools on Base. Not financial advice. Quicksilver is not a broker, exchange or investment adviser.";
const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Legal", path: "/legal" },
];

export const metadata: Metadata = pageMetadata({
  title: "Legal | Quicksilver",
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
          Quicksilver is an independent dev studio. The public products are Valid8, health scores for ERC-8004 agents on Base, and Tripwire, an onchain token scanner. $VLD8 is a token on Base issued through Mint Club.
        </p>
        <p>
          Scores and scans are automated readings of public data. They are not investment advice, an audit, or a promise of profit. Crypto assets can lose value.
        </p>
        <p>
          Quicksilver does not hold customer funds, open exchange accounts, or quote a return. Base and any other network set their own rules and fees.
        </p>
        <p>
          Questions:{" "}
          <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">{SUPPORT_EMAIL}</a>
          . See also the{" "}
          <Link href="/terms" className="text-[#7FE7DC] hover:underline">terms</Link>
          {" "}and{" "}
          <Link href="/privacy" className="text-[#7FE7DC] hover:underline">privacy</Link>
          {" "}pages.
        </p>
      </div>
    </article>
  );
}
