import type { Metadata } from "next";
import Link from "next/link";
import {
  FARCASTER_PROFILE_URL,
  GITHUB_REPO_URL,
  SUPPORT_EMAIL,
  X_TRIPWIRE_URL,
  X_TYFU_URL,
} from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About | Quicksilver Algo Systems",
  description: "Quicksilver Algo Systems, founded by tyfugotchu.base.eth, builds Valid8 and Tripwire on Base.",
  path: "/about",
});

const LINKS = [
  { href: X_TYFU_URL, label: "X @tyfugotchu" },
  { href: X_TRIPWIRE_URL, label: "X @tripwirescanner" },
  { href: FARCASTER_PROFILE_URL, label: "Farcaster @tyfugotchu" },
  { href: GITHUB_REPO_URL, label: "GitHub TyFuGotchu/qas-main" },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">About</h1>
      <p className="text-[15px] leading-relaxed text-[var(--qs-muted)]">
        Quicksilver Algo Systems is an independent dev studio founded by tyfugotchu.base.eth. The studio builds onchain tools on Base.
      </p>
      <section className="qs-panel space-y-2 p-4">
        <h2 className="text-[15px] font-medium text-white">Valid8</h2>
        <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
          Valid8 publishes health scores for ERC-8004 agents registered on Base. Each score is an automated check of a public agent endpoint, with the evidence stored beside it.
        </p>
        <Link className="text-[14px] text-[var(--qs-accent-2)]" href="/valid8">Explore Valid8</Link>
      </section>
      <section className="qs-panel space-y-2 p-4">
        <h2 className="text-[15px] font-medium text-white">Tripwire</h2>
        <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
          Tripwire is an onchain token scanner. It reads public contract checks and turns them into one scan before you look at a token.
        </p>
        <Link className="text-[14px] text-[var(--qs-accent-2)]" href="/tripwire">Launch Tripwire</Link>
      </section>
      <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
        The live network is Base. Other networks are not integrations yet.
      </p>
      <p className="flex flex-wrap gap-x-4 gap-y-2 text-[14px]">
        {LINKS.map((link) => (
          <a key={link.href} className="text-[var(--qs-accent-2)]" href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ))}
        <a className="text-[var(--qs-accent-2)]" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </p>
    </article>
  );
}
