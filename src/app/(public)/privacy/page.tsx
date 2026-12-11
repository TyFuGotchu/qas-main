import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";
import { WHOP_LINKS } from "@/lib/whop";

const TITLE = "Privacy Policy | Quicksilver Algo";
const DESCRIPTION =
  "How Quicksilver Algo handles account data on this site. Card payments and billing are handled by Whop.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalDraft
      title="Privacy Policy"
      showBanner={false}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Privacy", path: "/privacy" },
      ]}
    >
      <p>Last updated December 4, 2026.</p>
      <p>
        Quicksilver Algo Systems operates quicksilveralgo.com. This policy
        describes the site. Purchases and billing are handled through Whop at{" "}
        <a
          href={WHOP_LINKS.store}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#7FE7DC] hover:underline"
        >
          {WHOP_LINKS.store}
        </a>
        . Whop processes payment details under Whop&apos;s own privacy policy.
        This site does not store card numbers.
      </p>
      <p>If you create an account here, we store:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Your email address and optional name</li>
        <li>A hash of your password, not the password itself</li>
        <li>Account status needed to sign you in</li>
        <li>Messages you send to support or the custom-bot inquiry form</li>
      </ul>
      <p>
        The site uses Google Analytics 4 (measurement ID G-QGV9HDNZ2E) to
        understand page visits. Transactional email is sent with Resend. The
        site is hosted on Railway with a PostgreSQL database.
      </p>
      <p>
        We use this information to run the site, keep accounts signed in, reply
        to support, and understand which pages are used. We do not sell personal
        information.
      </p>
      <p>
        You can ask us to correct account details or close a site account by
        emailing{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
          {SUPPORT_EMAIL}
        </a>
        . Whop membership data is controlled in your Whop account.
      </p>
      <p>
        See also{" "}
        <Link href="/terms" className="text-[#7FE7DC] hover:underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/refund" className="text-[#7FE7DC] hover:underline">
          Refunds
        </Link>
        .
      </p>
      <h2>DRAFT - needs review. Valid8</h2>
      <p>
        DRAFT - needs review. A Valid8 sign-in stores a wallet address and a
        session cookie. An API key is stored only as a hash. Probe evidence is
        public because the score is public. The site does not ask for a token
        approval. Wallet addresses on the optional founding list are the address
        and a timestamp only.
      </p>
    </LegalDraft>
  );
}
