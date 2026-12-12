import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Academy | Quicksilver",
  description: "Notes on building on Base: ERC-8004 agents, x402, Valid8 health scores and Tripwire scans.",
  path: "/academy",
});

export default function AcademyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">Academy</h1>
      <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
        Short notes on building on Base. The subjects are ERC-8004 agents, x402 payments, Valid8 health scores, Tripwire token scans, and tokens. This is software documentation, not a trading course.
      </p>
      <ul className="space-y-2 text-[14px]">
        <li><Link className="text-[var(--qs-accent-2)]" href="/valid8/methodology">How Valid8 scores an agent</Link></li>
        <li><Link className="text-[var(--qs-accent-2)]" href="/valid8/docs">Valid8 API</Link></li>
        <li><Link className="text-[var(--qs-accent-2)]" href="/valid8/mcp">Valid8 MCP</Link></li>
        <li><Link className="text-[var(--qs-accent-2)]" href="/tripwire/how-to-spot-a-rug">How Tripwire reads a token</Link></li>
        <li><Link className="text-[var(--qs-accent-2)]" href="/glossary">Glossary</Link></li>
      </ul>
    </article>
  );
}
