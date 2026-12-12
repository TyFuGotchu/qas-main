import type { Metadata } from "next";
import Link from "next/link";
import { X_TRIPWIRE_URL, X_TYFU_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About | Quicksilver",
  description: "Quicksilver is an independent dev studio building onchain tools on Base and beyond.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">About</h1>
      <p className="text-[15px] leading-relaxed text-[var(--qs-muted)]">
        Quicksilver is an independent dev studio shipping open infrastructure for AI agents, tokens and traders onchain. Live on Base, expanding to other networks.
      </p>
      <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
        The live work is <Link className="text-[var(--qs-accent-2)]" href="/valid8">Valid8</Link>, health scores for ERC-8004 agents, and <Link className="text-[var(--qs-accent-2)]" href="/tripwire">Tripwire</Link>, an onchain token scanner. $VLD8 is the Valid8 token on Base via Mint Club.
      </p>
      <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
        The software and the data are tools. They are not financial advice. Quicksilver is not a broker, exchange or investment adviser.
      </p>
      <p className="flex flex-wrap gap-4 text-[14px]">
        <a className="text-[var(--qs-accent-2)]" href={X_TYFU_URL}>@tyfugotchu</a>
        <a className="text-[var(--qs-accent-2)]" href={X_TRIPWIRE_URL}>@tripwirescanner</a>
        <Link className="text-[var(--qs-accent-2)]" href="/valid8/leaderboard">Leaderboard</Link>
      </p>
    </article>
  );
}
