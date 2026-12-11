import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Overview } from "@/components/tripwire/Overview";
import { PlatformDisclosure } from "@/components/tripwire/PlatformDisclosure";
import { TripwireTerminal } from "@/components/tripwire/TripwireTerminal";
import { TokenProject } from "@/components/tokens/TokenProject";
import { getProjects } from "@/config/projects";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { tokenPageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import {
  TRIPWIRE_NOTE,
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

const tripwireToken = getProjects().find((project) => project.slug === "tripwire");

export const metadata: Metadata = tokenPageMetadata(
  tripwireToken ?? {
    name: "Tripwire",
    ticker: "TRIPWIRE",
    chain: "Base",
    description: DESCRIPTION,
  },
  "/tripwire"
);

export default function TripwirePage() {
  const token = getProjects().find((project) => project.slug === "tripwire");
  if (!token) return null;
  return (
    <TokenProject token={token}>
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />

      <p className="qs-label">Tripwire Scanner, built by Quicksilver Algo Systems.</p>
      <h2 className="text-[22px] font-bold tracking-tight text-white">Tripwire Terminal</h2>
      <p className="max-w-2xl text-[14px] leading-relaxed text-[var(--qs-muted)]">
        Scan any Base contract, read the risk score, and hold yourself to a no-sell pledge. The
        terminal reads the contract, not a chart.
      </p>

      <div>
        <Overview />
      </div>

      <div id="scanner">
        <TripwireTerminal />
      </div>

      <div className="max-w-3xl space-y-8">
        <section>
          <h2 className="text-[18px] font-semibold text-white">What the scanner checks</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[var(--qs-text)]">
            {CHECKS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-white">How to use it</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-[var(--qs-text)]">
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-white">The 15-tier ladder</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--qs-text)]">
            Rank is read from the connected Base wallet, 50,000 to 10,000,000+ $TRIPWIRE. Every rung
            is a holding threshold, and the terminal shows exactly how many tokens sit between the
            wallet and the next one.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="qs-panel p-3">
              <h3 className="text-[15px] font-semibold text-white">Public Recon</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--qs-muted)]">
                No holding required. Paste a contract and read the score, the flags, and the status
                feed.
              </p>
            </div>
            <div className="qs-panel p-3">
              <h3 className="text-[15px] font-semibold text-white">Recon Ladder · Tiers 1–6</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--qs-muted)]">
                50,000 to 300,000 $TRIPWIRE unlocks the live Tripwire alert feed and the weekly
                session and volatility drops. Tier 6 also opens the Quicksilver alert desk and the
                full scanner report.
              </p>
            </div>
            <div className="qs-panel p-3">
              <h3 className="text-[15px] font-semibold text-white">Operator Ladder · Tiers 7–12</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--qs-muted)]">
                400,000 to 900,000 $TRIPWIRE adds scanner priority and the weekly macro and session
                notes.
              </p>
            </div>
            <div className="qs-panel p-3">
              <h3 className="text-[15px] font-semibold text-white">Tier 13 · Quant Sentinel</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--qs-muted)]">
                1,000,000 $TRIPWIRE unlocks the full holder-only preset and config vault and the
                Quant Protocol claim for TradeLocker Desktop. Holding only — no burn is required.
                Tiers 14 and 15 add priority onboarding and the founding engineering room.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold text-white">$TRIPWIRE on Base</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--qs-text)]">
            $TRIPWIRE is the utility token for the scanner. The contract address, live pair, burn
            address, and trade link sit in the token bar above.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <a href="#scanner" className="qs-btn h-10 px-4">
              Open the Tripwire scanner
            </a>
            <a href={TRIPWIRE_X_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[var(--qs-border)] px-4 text-[13px] font-semibold text-[var(--qs-text)] hover:border-[var(--qs-accent)] hover:text-[var(--qs-accent-2)]">
              Follow on X
            </a>
          </div>
        </section>

        <p className="text-[14px] leading-relaxed text-[var(--qs-text)]">
          <Link href="/tripwire/how-to-spot-a-rug" className="qs-link font-semibold">
            How to spot a rug on Base
          </Link>
          , then scan the contract in the terminal.
        </p>

        <PlatformDisclosure />

        <p className="font-mono text-[11px] leading-relaxed text-[var(--qs-muted)]">{TRIPWIRE_NOTE}</p>
        <p className="font-mono text-[11px] leading-relaxed text-[var(--qs-muted)]">{LEGAL_FOOTER}</p>
      </div>
    </TokenProject>
  );
}
