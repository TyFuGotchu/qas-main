import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_MAILTO, SUPPORT_TOPICS } from "@/lib/support";
import { LEGAL_FOOTER } from "@/lib/site-ia";

export const metadata: Metadata = {
  title: "Support",
  description: `Contact Quicksilver about the TradeLocker bot, billing, or login. Email ${SUPPORT_EMAIL}. ${SUPPORT_HOURS}.`,
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <article>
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
        <Link href="/bot" className="text-[#7FE7DC] hover:underline">
          Bot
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
