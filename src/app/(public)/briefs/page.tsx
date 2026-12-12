import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Briefs | Quicksilver",
  description: "Short build notes from Quicksilver on Base: Valid8, Tripwire, ERC-8004 and x402.",
  path: "/briefs",
});

const NOTES = [
  {
    title: "Valid8 indexes ERC-8004 agents on Base",
    body: "Each score is an automated health check of a public agent endpoint. It is a technical reading, not an endorsement of the agent or its owner.",
  },
  {
    title: "Tripwire scans tokens on Base",
    body: "The scanner reads contract checks such as honeypot simulation, tax, LP lock and deployer flags. A scan is a filter. It is not a price and not a recommendation.",
  },
  {
    title: "x402 sits next to the agent",
    body: "Where an agent declares x402, Valid8 records that the endpoint says it can take payment. The declaration is data. It is not a promise that a payment will succeed.",
  },
];

export default function BriefsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-[28px] font-bold text-white">Briefs</h1>
      <p className="text-[14px] leading-relaxed text-[var(--qs-muted)]">
        Build notes from the studio. Live product pages are{" "}
        <Link className="text-[var(--qs-accent-2)]" href="/valid8">Valid8</Link>
        {" "}and{" "}
        <Link className="text-[var(--qs-accent-2)]" href="/tripwire">Tripwire</Link>.
      </p>
      <div className="space-y-3">
        {NOTES.map((note) => (
          <section key={note.title} className="qs-panel p-4">
            <h2 className="text-[15px] font-medium text-white">{note.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--qs-muted)]">{note.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
