import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Overview } from "@/components/tripwire/Overview";
import { PlatformDisclosure } from "@/components/tripwire/PlatformDisclosure";
import { TripwireTerminal } from "@/components/tripwire/TripwireTerminal";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import {
  TRIPWIRE_BOT_URL,
  TRIPWIRE_GROUP_URL,
  TRIPWIRE_NOTE,
  TRIPWIRE_TITLE,
  TRIPWIRE_X_URL,
} from "@/lib/tripwire";

const DESCRIPTION =
  "Tripwire Terminal scans any Base token for honeypots, hidden tax, LP lock, and deployer risk. Pledge not to sell, burn $TRIPWIRE, and earn badges.";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Tripwire", path: "/tripwire" },
];

const CHECKS = [
  "Buy/sell simulation (honeypot test)",
  "Hidden buy/sell tax",
  "LP lock status",
  "Deployer and owner powers",
  "0-100 Tripwire Risk Score",
];

const STEPS = [
  "Paste a Base contract address.",
  "Read the risk score and every flag.",
  "Connect a wallet to pledge or burn.",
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
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />

      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
        Tripwire Scanner, built by Quicksilver Algo Systems.
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
        Tripwire Terminal
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#C9C2D6]">
        Scan any Base contract, read the risk score, and hold yourself to a no-sell pledge. The
        terminal reads the contract, not a chart.
      </p>

      <div className="mt-10">
        <Overview />
      </div>

      <div className="mt-6">
        <TripwireTerminal />
      </div>

      <div className="mx-auto mt-16 max-w-3xl">
        <section>
          <h2 className="text-2xl font-semibold text-[#F3F5F7]">What the scanner checks</h2>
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
          <h2 className="text-2xl font-semibold text-[#F3F5F7]">Tiers and holder access</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5">
              <h3 className="text-lg font-semibold text-[#F3F5F7]">Free scans</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C9C2D6]">
                Public Recon needs no holding. Paste a contract and read the score.
              </p>
            </div>
            <div className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-5">
              <h3 className="text-lg font-semibold text-[#F3F5F7]">Sentinel</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C9C2D6]">
                Holding 300,000 $TRIPWIRE in a connected wallet unlocks the Quicksilver signal desk
                and the full scanner report.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold text-[#F3F5F7]">$TRIPWIRE on Base</h2>
          <p className="mt-4 text-base leading-relaxed text-[#C9C2D6]">
            $TRIPWIRE is the utility token for the scanner. The contract address, live pair, burn
            address, and trade link sit in the token bar above.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a href={TRIPWIRE_BOT_URL} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
              Open the Telegram scanner
            </a>
            <a href={TRIPWIRE_GROUP_URL} target="_blank" rel="noopener noreferrer" className={SECONDARY}>
              Add it to your group
            </a>
            <a href={TRIPWIRE_X_URL} target="_blank" rel="noopener noreferrer" className={SECONDARY}>
              Follow on X
            </a>
          </div>
        </section>

        <p className="mt-12 text-base leading-relaxed text-[#C9C2D6]">
          <Link href="/tripwire/how-to-spot-a-rug" className="text-[#7FE7DC] hover:underline">
            How to spot a rug on Base
          </Link>
          , then scan the contract in the terminal.
        </p>

        <div className="mt-12">
          <PlatformDisclosure />
        </div>

        <p className="mt-10 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{TRIPWIRE_NOTE}</p>
        <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{LEGAL_FOOTER}</p>
      </div>
    </div>
  );
}
