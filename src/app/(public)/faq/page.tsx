import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "FAQ | Quicksilver",
  description: "Questions about Quicksilver on Base: Valid8 scores, Tripwire scans and the $VLD8 token.",
  path: "/faq",
});

const QUESTIONS = [
  ["What is Quicksilver?", "An independent dev studio. It ships open onchain tools on Base, starting with Valid8, Tripwire and the $VLD8 token."],
  ["What does Valid8 score?", "Public ERC-8004 agent endpoints on Base. A score is an automated health check at the time shown. It is not an audit or an endorsement."],
  ["What does Tripwire scan?", "Token contracts on Base. The reading covers checks such as honeypot simulation, tax, LP lock and deployer flags. It is not a price and not a recommendation."],
  ["What is $VLD8?", "A token on Base issued through Mint Club. Crypto assets are volatile and can lose value. Quicksilver does not quote a price or a return."],
  ["Which network is live?", "Base. Other networks are not integrations yet. The home page marks them as coming."],
  ["How do I reach the studio?", "Email supportteam@quicksilveralgo.com. The support page lists that address."],
];

export default function FaqPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">FAQ</h1>
      <div className="space-y-3">
        {QUESTIONS.map(([question, answer]) => (
          <section key={question} className="qs-panel p-4">
            <h2 className="text-[15px] font-medium text-white">{question}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--qs-muted)]">{answer}</p>
          </section>
        ))}
      </div>
      <p className="text-[13px]">
        <Link className="text-[var(--qs-accent-2)]" href="/support">Support</Link>
      </p>
    </article>
  );
}
