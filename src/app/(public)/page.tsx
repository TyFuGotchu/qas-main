import type { Metadata } from "next";
import Link from "next/link";
import { Vld8Launch } from "@/components/home/Vld8Launch";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { X_TRIPWIRE_URL, X_TYFU_URL, launchAt } from "@/config/site";
import { organizationJsonLd, tripwireAppJsonLd, valid8AppJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { stats } from "@/lib/valid8/queries";

const TITLE = "Quicksilver | Onchain tools built on Base";
const DESCRIPTION =
  "Quicksilver builds open onchain infrastructure on Base: Valid8 agent health scores, Tripwire token scanning and the $VLD8 token.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/",
});

export const revalidate = 60;

const COMING_NETWORKS = ["Ethereum", "Arbitrum", "Optimism", "Solana"];

export default async function HomePage() {
  let indexed = "—";
  let scored = "—";
  let healthy = "—";
  try {
    const live = await stats();
    indexed = live.indexed.toLocaleString("en-US");
    scored = live.scored.toLocaleString("en-US");
    healthy = live.healthy.toLocaleString("en-US");
  } catch {
    // The cards keep their height when the index is unreachable.
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <JsonLdScript
        data={[
          websiteJsonLd({ name: "Quicksilver", description: DESCRIPTION }),
          organizationJsonLd(),
          valid8AppJsonLd(),
          tripwireAppJsonLd(),
        ]}
      />
      <header className="pt-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--qs-muted)]">Quicksilver</p>
        <h1 className="mt-2 max-w-3xl text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[36px]">
          We build onchain tools on Base 🟦 and beyond.
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--qs-muted)]">
          Quicksilver is an independent dev studio shipping open infrastructure for AI agents, tokens and traders onchain. Live on Base, expanding to other networks.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/valid8"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#8B5CF6] px-4 text-[14px] font-semibold text-white"
          >
            Explore Valid8
          </Link>
          <Link
            href="/tripwire"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[var(--qs-border)] px-4 text-[14px] font-semibold text-white"
          >
            Launch Tripwire
          </Link>
        </div>
      </header>

      <section>
        <h2 className="text-[14px] font-medium text-white">What we&apos;re building</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <article className="qs-panel flex min-h-[180px] flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-white">Valid8</h3>
              <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#22C55E]">
                LIVE
              </span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--qs-muted)]">
              Health scores for every ERC-8004 agent on Base.
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-[12px]">
              <Count label="Indexed" value={indexed} />
              <Count label="Scored" value={scored} />
              <Count label="Healthy" value={healthy} />
            </dl>
            <Link href="/valid8" className="mt-auto pt-4 text-[13px] text-[var(--qs-accent-2)]">
              Open Valid8
            </Link>
          </article>

          <article className="qs-panel flex min-h-[180px] flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-white">Tripwire</h3>
              <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#22C55E]">
                LIVE
              </span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--qs-muted)]">
              Onchain token scanner.
            </p>
            <Link href="/tripwire" className="mt-auto pt-4 text-[13px] text-[var(--qs-accent-2)]">
              Launch Tripwire
            </Link>
          </article>

          <article className="qs-panel flex min-h-[180px] flex-col p-4">
            <h3 className="text-[16px] font-semibold text-white">$VLD8</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--qs-muted)]">
              Token on Base via Mint Club.
            </p>
            <div className="mt-4">
              <Vld8Launch launchAt={launchAt()} />
            </div>
          </article>
        </div>
      </section>

      <section className="qs-panel p-4">
        <div className="flex flex-wrap items-center gap-3">
          <BaseMark />
          <div>
            <p className="text-[14px] font-medium text-white">Built on Base</p>
            <p className="text-[13px] text-[var(--qs-muted)]">ERC-8004 · x402 · USDC on Base</p>
          </div>
        </div>
        <div className="mt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--qs-muted)]">More networks coming</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COMING_NETWORKS.map((name) => (
              <li
                key={name}
                className="rounded-full border border-[var(--qs-border)] px-2.5 py-1 text-[12px] text-[var(--qs-muted)]"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="qs-panel p-4">
        <h2 className="text-[14px] font-medium text-white">Building in public</h2>
        <p className="mt-2 text-[13px] text-[var(--qs-muted)]">
          Follow the work, the scanner, and the agent leaderboard.
        </p>
        <p className="mt-3 flex flex-wrap gap-4 text-[13px]">
          <a className="text-[var(--qs-accent-2)]" href={X_TYFU_URL}>
            @tyfugotchu
          </a>
          <a className="text-[var(--qs-accent-2)]" href={X_TRIPWIRE_URL}>
            @tripwirescanner
          </a>
          <Link className="text-[var(--qs-accent-2)]" href="/valid8/leaderboard">
            Leaderboard
          </Link>
        </p>
      </section>
    </div>
  );
}

function Count({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-[var(--qs-muted)]">{label}</dt>
      <dd className="font-mono text-[16px] tabular-nums text-white">{value}</dd>
    </div>
  );
}

function BaseMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <circle cx="14" cy="14" r="13" fill="#0052FF" />
      <circle cx="14" cy="14" r="5.5" fill="#fff" />
    </svg>
  );
}
