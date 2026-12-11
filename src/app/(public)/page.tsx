import type { Metadata } from "next";
import Link from "next/link";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { CopyButton } from "@/components/valid8/CopyButton";
import { TokenChip } from "@/components/valid8/TokenChip";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProjects, type ProjectConfig } from "@/config/projects";
import { launchAt, tokenAddress, tokenPhase } from "@/config/site";
import { marketForToken, type MarketQuote } from "@/lib/valid8/market";
import { stats } from "@/lib/valid8/queries";
import { formatLaunchEt, formatLaunchUtc, sparkline } from "@/lib/valid8/format";
import { TRIPWIRE_CONTRACT } from "@/lib/tripwire";

const TITLE = "Quicksilver | Software on Base";
const DESCRIPTION =
  "Tools tied to the tokens we build. Scan any Base token with Tripwire. Check any onchain AI agent with Valid8.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/",
});

export const revalidate = 60;

export default async function HomePage() {
  const projects = getProjects();
  const quotes = await Promise.all(
    projects.map(async (project) => {
      if (project.status !== "live" || !project.tokenAddress) return null;
      return Promise.race([
        marketForToken(project.tokenAddress),
        new Promise<MarketQuote | null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
    })
  );
  const live = await stats();
  const liveProjects = projects.filter((project) => project.status === "live").length;
  const phase = tokenPhase();
  const address = tokenAddress();
  const launch = launchAt();
  return (
    <div className="space-y-4">
      <JsonLdScript data={[websiteJsonLd({ description: DESCRIPTION }), organizationJsonLd(), catalogJsonLd()]} />
      <header>
        <h1 className="text-[28px] font-bold tracking-tight text-white">Quicksilver. Software on Base.</h1>
        <p className="mt-1 max-w-2xl text-[13px] text-[var(--qs-muted)]">{DESCRIPTION}</p>
      </header>
      <section className="grid grid-cols-2 gap-2 md:grid-cols-3">
        <Stat label="Projects live" value={String(liveProjects)} />
        {live.scored > 0 ? <Stat label="Valid8 agents scored" value={live.scored.toLocaleString("en-US")} /> : null}
        {phase === "live" && live.burned ? <Stat label="VLD8 burned" value={live.burned} /> : null}
      </section>
      <div className="space-y-2 lg:hidden">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} quote={quotes[index]} />
        ))}
      </div>
      <div className="hidden overflow-x-auto rounded-[12px] border border-[var(--qs-border)] lg:block">
        <table className="w-full min-w-[880px] text-left text-[13px]">
          <thead className="bg-[var(--qs-panel-2)] text-[12px] text-[var(--qs-muted)]">
            <tr>
              <th scope="col" className="px-2 py-2 font-medium">Project</th>
              <th scope="col" className="px-2 py-2 font-medium">Status</th>
              <th scope="col" className="px-2 py-2 font-medium">Price</th>
              <th scope="col" className="px-2 py-2 font-medium">24h</th>
              <th scope="col" className="px-2 py-2 font-medium">Chart</th>
              <th scope="col" className="px-2 py-2 font-medium">Holders</th>
              <th scope="col" className="px-2 py-2 font-medium">Volume</th>
              <th scope="col" className="px-2 py-2 font-medium">Contract</th>
              <th scope="col" className="px-2 py-2 font-medium">Open</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project, index) => (
              <ProjectRow key={project.slug} project={project} quote={quotes[index]} />
            ))}
          </tbody>
        </table>
      </div>
      <section className="grid gap-2 md:grid-cols-2">
        <div className="qs-panel text-[13px]">
          <h2 className="border-b border-[var(--qs-border)] px-3 py-2 text-[14px] font-medium">Products</h2>
          <div className="border-b border-[var(--qs-border)] px-3 py-2">
            <Link href="/tripwire" className="text-[var(--qs-accent-2)]">Tripwire</Link>
            <p className="text-[var(--qs-muted)]">Scan any Base token for honeypot, tax, LP lock and deployer risk.</p>
          </div>
          <div className="px-3 py-2">
            <Link href="/valid8" className="text-[var(--qs-accent-2)]">Valid8</Link>
            <p className="text-[var(--qs-muted)]">Technical health scores, badges and an API for ERC-8004 agents on Base.</p>
          </div>
        </div>
        <div className="qs-panel p-3 text-[13px]">
          <h2 className="text-[14px] font-medium">TradeLocker Bot</h2>
          <p className="mt-1 text-[var(--qs-muted)]">Quant Protocol for TradeLocker Desktop. $199 per 30 days or $1,499 for 12 months.</p>
          <p className="mt-3 flex gap-3">
            <Link href="/tradelocker-trading-bot" className="rounded border border-[var(--qs-border)] px-2 py-1 text-[var(--qs-accent-2)]">View bot</Link>
            <Link href="/pricing" className="rounded border border-[var(--qs-border)] px-2 py-1 text-[var(--qs-accent-2)]">Pricing</Link>
          </p>
        </div>
      </section>
      <section className="grid gap-2 md:grid-cols-2">
        <div className="space-y-2 qs-panel p-3 text-[13px]">
          <h2 className="text-[14px] font-medium">Valid8</h2>
          {phase === "live" && address ? (
            <p>Live on Base.</p>
          ) : phase === "minted" && address ? (
            <p>{`Minted on Base. Public launch ${formatLaunchEt(launch)}. ${formatLaunchUtc(launch)}.`}</p>
          ) : (
            <p className="text-[var(--qs-muted)]">Coming soon. Reads and badges stay free.</p>
          )}
          {phase !== "unset" && address ? <TokenChip address={address} /> : null}
          <p className="flex flex-wrap gap-3">
            <Link className="text-[var(--qs-accent-2)]" href="/valid8/agents">Agents</Link>
            <Link className="text-[var(--qs-accent-2)]" href="/valid8/methodology">Methodology</Link>
            <Link className="text-[var(--qs-accent-2)]" href="/valid8/docs">API docs</Link>
            <Link className="text-[var(--qs-accent-2)]" href="/valid8/token">Token</Link>
          </p>
        </div>
        <div className="space-y-2 qs-panel p-3 text-[13px]">
          <h2 className="text-[14px] font-medium">Tripwire</h2>
          <p className="text-[var(--qs-muted)]">Scanner for any Base token. Contract on Base:</p>
          <p className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
            <span className="break-all">{TRIPWIRE_CONTRACT}</span>
            <CopyButton value={TRIPWIRE_CONTRACT} />
            <a className="text-[var(--qs-accent-2)]" href={`https://basescan.org/token/${TRIPWIRE_CONTRACT}`}>Basescan</a>
          </p>
          <p>
            <Link href="/tripwire" className="rounded border border-[var(--qs-border)] px-2 py-1 text-[var(--qs-accent-2)]">Open the scanner</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function formatVolume(value: string | null): string {
  if (!value) return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="qs-panel px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-[var(--qs-muted)]">{label}</p>
      <p className="font-mono text-[18px] tabular-nums">{value}</p>
    </div>
  );
}

function changeLabel(quote: MarketQuote | null): { text: string; className: string; up: boolean } {
  const change = quote?.change24h;
  if (change == null) return { text: "—", className: "text-[var(--qs-muted)]", up: false };
  const up = change >= 0;
  return {
    text: `${up ? "▲" : "▼"} ${Math.abs(change).toFixed(2)}%`,
    className: up ? "text-[#22c55e]" : "text-[#ef4444]",
    up,
  };
}

function ProjectCard({ project, quote }: { project: ProjectConfig; quote: MarketQuote | null }) {
  const change = changeLabel(quote);
  return (
    <article className="qs-panel p-3 text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-medium">{project.name}</h2>
          <p className="font-mono text-[11px] text-[var(--qs-muted)]">${project.ticker}</p>
        </div>
        <span className={project.status === "live" ? "text-[#22c55e]" : "text-[var(--qs-muted)]"}>
          {project.status === "live" ? "Live" : "Coming soon"}
        </span>
      </div>
      <p className="mt-2 font-mono tabular-nums">
        {quote?.price ? `$${quote.price}` : "—"} <span className={change.className}>{change.text}</span>
      </p>
      <p className="mt-2">
        <Link href={project.href} className="inline-flex rounded border border-[var(--qs-border)] px-2 py-1 text-[var(--qs-accent-2)]">Open</Link>
      </p>
    </article>
  );
}

function ProjectRow({
  project,
  quote,
}: {
  project: ProjectConfig;
  quote: MarketQuote | null;
}) {
  const change = changeLabel(quote);
  const points = sparkline(quote?.spark ?? []);
  return (
    <tr className="border-t border-[var(--qs-border)] hover:bg-[var(--qs-panel-2)]">
      <td className="px-2 py-2">
        <div className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden><rect width="22" height="22" rx="6" fill="#14141F" stroke="#8B5CF6" /><text x="11" y="15" textAnchor="middle" fontSize="11" fill="#F4F4F5">{project.name.slice(0, 1)}</text></svg>
          <div>
            <div className="font-medium">{project.name}</div>
            <div className="font-mono text-[11px] text-[var(--qs-muted)]">${project.ticker}</div>
          </div>
        </div>
      </td>
      <td className="px-2 py-2">
        <span className={project.status === "live" ? "text-[#22c55e]" : "text-[var(--qs-muted)]"}>
          {project.status === "live" ? "Live" : "Coming soon"}
        </span>
      </td>
      <td className="px-2 py-2 font-mono tabular-nums">{quote?.price ? `$${quote.price}` : "—"}</td>
      <td className={`px-2 py-2 font-mono tabular-nums ${change.className}`}>{change.text}</td>
      <td className="px-2 py-2">
        {points ? (
          <svg width="96" height="28" aria-hidden>
            <polyline fill="none" stroke={change.up ? "#22c55e" : "#ef4444"} strokeWidth="1.4" points={points} />
          </svg>
        ) : "—"}
      </td>
      <td className="px-2 py-2 font-mono tabular-nums">{quote?.holders ?? "—"}</td>
      <td className="px-2 py-2 font-mono tabular-nums">{formatVolume(quote?.volume24h ?? null)}</td>
      <td className="px-2 py-2">
        {project.tokenAddress ? (
          <span className="inline-flex items-center gap-2 font-mono text-[12px]">
            {project.tokenAddress.slice(0, 6)}…{project.tokenAddress.slice(-4)}
            <CopyButton value={project.tokenAddress} />
            <a className="text-[var(--qs-accent-2)]" href={`https://basescan.org/token/${project.tokenAddress}`}>Basescan</a>
          </span>
        ) : "—"}
      </td>
      <td className="px-2 py-2">
        <Link href={project.href} className="rounded border border-[var(--qs-border)] px-2 py-1 text-[var(--qs-accent-2)]">{project.status === "live" ? "Open" : "Explore Valid8"}</Link>
      </td>
    </tr>
  );
}
