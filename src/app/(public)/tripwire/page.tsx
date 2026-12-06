import type { Metadata } from "next";
import Link from "next/link";
import { CopyContractButton } from "@/components/marketing/CopyContractButton";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import {
  TRIPWIRE_BASESCAN_URL,
  TRIPWIRE_BOT_URL,
  TRIPWIRE_CONTRACT,
  TRIPWIRE_GROUP_URL,
  TRIPWIRE_NOTE,
  TRIPWIRE_TITLE,
  TRIPWIRE_X_URL,
} from "@/lib/tripwire";

const DESCRIPTION =
  "Tripwire Scanner checks a Base token for honeypots, hidden tax, LP lock, and deployer risk before you buy. Free scans. No returns promised.";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Tripwire", path: "/tripwire" },
];

const CHECKS = [
  "Buy/sell simulation (honeypot test)",
  "Hidden buy/sell tax",
  "LP lock status",
  "Deployer/owner checks",
  "0-100 risk score in seconds",
];

const STEPS = [
  "Open the bot.",
  "Paste a Base contract address.",
  "Read the risk score before you buy.",
];

const PRIMARY =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

const SECONDARY =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] px-5 text-sm text-[#C9C2D6] transition-colors hover:text-[#7FE7DC]";

export const metadata: Metadata = pageMetadata({
  title: TRIPWIRE_TITLE,
  description: DESCRIPTION,
  path: "/tripwire",
  keywords: ["Tripwire Scanner", "Base token scanner", "honeypot check"],
});

export default function TripwirePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
        Tripwire Scanner, built by Quicksilver Algo Systems.
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
        Check any Base token before you buy.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-[#C9C2D6]">
        Paste a contract. Tripwire simulates the trade, reads the tax and the liquidity lock, and
        returns a risk score before you swap.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a href={TRIPWIRE_BOT_URL} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
          Open the free scanner
        </a>
        <a href={TRIPWIRE_GROUP_URL} target="_blank" rel="noopener noreferrer" className={SECONDARY}>
          Add it to your group
        </a>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">What it checks</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-[#C9C2D6]">
          {CHECKS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">How to use it</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-relaxed text-[#C9C2D6]">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Free scans and holder access</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5">
            <h3 className="text-lg font-semibold text-[#F3F5F7]">Free</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#C9C2D6]">
              Free scans for everyone. Open the bot and check a contract without a holding.
            </p>
          </div>
          <div className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5">
            <h3 className="text-lg font-semibold text-[#F3F5F7]">Holders</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#C9C2D6]">
              Holding 300,000 $TRIPWIRE (verified in the bot with /verify) unlocks unlimited scans,
              full reports, alerts and /watch.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">$TRIPWIRE</h2>
        <p className="mt-4 text-base leading-relaxed text-[#C9C2D6]">
          $TRIPWIRE is on Base, launched via Clanker. It is the utility token for the scanner.
        </p>
        <div className="mt-4 flex flex-col gap-3 rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-all font-mono text-sm text-[#F3F5F7]">{TRIPWIRE_CONTRACT}</p>
          <CopyContractButton value={TRIPWIRE_CONTRACT} />
        </div>
        <ul className="mt-4 space-y-2 text-base">
          <li>
            <a
              href={TRIPWIRE_BASESCAN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7FE7DC] hover:underline"
            >
              BaseScan
            </a>
          </li>
          <li>
            <a
              href={TRIPWIRE_X_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7FE7DC] hover:underline"
            >
              X
            </a>
          </li>
          <li>
            <a
              href={TRIPWIRE_BOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#7FE7DC] hover:underline"
            >
              Telegram
            </a>
          </li>
        </ul>
      </section>

      <p className="mt-12 text-base leading-relaxed text-[#C9C2D6]">
        <Link href="/tripwire/how-to-spot-a-rug" className="text-[#7FE7DC] hover:underline">
          How to spot a rug on Base
        </Link>
        , then scan the contract in Tripwire.
      </p>

      <p className="mt-10 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{TRIPWIRE_NOTE}</p>
      <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{LEGAL_FOOTER}</p>
    </article>
  );
}
