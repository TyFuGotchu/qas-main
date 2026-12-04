import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_MAILTO, SUPPORT_TOPICS } from "@/lib/support";
import { LEGAL_FOOTER } from "@/lib/site-ia";

const TITLE = "TradeLocker Bot Support | Quicksilver";
const DESCRIPTION =
  "Email support for the TradeLocker bot, Whop billing, and login. Official support is email only.";
const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Support", path: "/support" },
];

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/support",
});

export default function SupportPage() {
  return (
    <article>
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
        Support
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#F3F5F7]">
        Help with the TradeLocker bot
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#C9C2D6]">
        Email{" "}
        <a href={SUPPORT_MAILTO} className="text-[#7FE7DC] hover:underline">
          {SUPPORT_EMAIL}
        </a>
        . {SUPPORT_HOURS}. Official support is email only.
      </p>

      <ul className="mt-10 space-y-4">
        {SUPPORT_TOPICS.map((topic) => (
          <li key={topic.subject} className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5">
            <h2 className="text-lg font-semibold text-[#F3F5F7]">{topic.title}</h2>
            <p className="mt-2 text-sm text-[#C9C2D6]">{topic.description}</p>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-[#9AA3B2]">
        <Link href="/tradelocker-trading-bot" className="text-[#7FE7DC] hover:underline">
          TradeLocker trading bot
        </Link>
        {" · "}
        <Link href="/faq" className="text-[#7FE7DC] hover:underline">
          FAQ
        </Link>
        {" · "}
        <Link href="/pricing" className="text-[#7FE7DC] hover:underline">
          Pricing
        </Link>
        {" · "}
        <Link href="/login" className="text-[#7FE7DC] hover:underline">
          Login
        </Link>
        {" · "}
        <Link href="/legal" className="text-[#7FE7DC] hover:underline">
          Legal
        </Link>
      </p>
      <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{LEGAL_FOOTER}</p>
    </article>
  );
}
