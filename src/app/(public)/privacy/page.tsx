import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraft } from "@/components/legal/LegalDraft";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from "@/lib/support";

const DESCRIPTION =
  "How Quicksilver handles site data, wallet sessions, and public Valid8 probe evidence. The site does not store card numbers.";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | Quicksilver",
  description: DESCRIPTION,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalDraft
      title="Privacy Policy"
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Privacy", path: "/privacy" },
      ]}
    >
      <p>Last updated December 11, 2026.</p>
      <p>
        Quicksilver operates quicksilveralgo.com. This policy describes the site. The site does not run a checkout and does not store card numbers.
      </p>
      <p>If you email support, we store the message so we can reply. If you use Valid8 with a wallet, we store:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>The wallet address and a session cookie</li>
        <li>An API key only as a hash, when you create one</li>
        <li>Probe evidence, which is public because the score is public</li>
      </ul>
      <p>
        The site uses Google Analytics 4 (measurement ID G-QGV9HDNZ2E) to understand page visits. Transactional email is sent with Resend. The site is hosted on Railway with a PostgreSQL database.
      </p>
      <p>
        We use this information to run the tools, keep a wallet session signed in, reply to support, and understand which pages are used. We do not sell personal information. The site does not ask for a token approval to read a public score.
      </p>
      <p>
        You can ask us to correct details or close a site record by emailing{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">{SUPPORT_EMAIL}</a>.
        Public agent scores stay public.
      </p>
      <p>
        See also <Link href="/terms" className="text-[#7FE7DC] hover:underline">Terms</Link>.
      </p>
    </LegalDraft>
  );
}
