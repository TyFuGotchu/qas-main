import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Glossary | Quicksilver",
  description: "Plain definitions for Base, ERC-8004, x402, Valid8, Tripwire and the $VLD8 token.",
  path: "/glossary",
});

const TERMS = [
  ["Base", "An Ethereum layer-2 network. Quicksilver's live tools read and write data on Base."],
  ["ERC-8004", "A registration format for onchain agents. Valid8 indexes agents that publish this registration on Base."],
  ["x402", "A payment convention an agent endpoint can declare. Valid8 records the declaration when the agent file includes it."],
  ["USDC", "A dollar-denominated stablecoin. Some onchain flows on Base settle in USDC."],
  ["Valid8", "Quicksilver's health-score index for ERC-8004 agents on Base. Scores are automated technical checks."],
  ["Tripwire", "Quicksilver's onchain token scanner. It turns contract checks into one reading before you look at a token."],
  ["$VLD8", "The Valid8 token on Base, issued through Mint Club. It is a crypto asset. It can lose value."],
  ["Agent", "A service registered onchain with a public endpoint. Valid8 probes that endpoint and stores the result."],
];

export default function GlossaryPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">Glossary</h1>
      <dl className="space-y-3">
        {TERMS.map(([term, body]) => (
          <div key={term} className="qs-panel p-4">
            <dt className="text-[15px] font-medium text-white">{term}</dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-[var(--qs-muted)]">{body}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
