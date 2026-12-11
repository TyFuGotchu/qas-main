import type { Metadata } from "next";
import Link from "next/link";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { CopyButton } from "@/components/valid8/CopyButton";
import { catalogJsonLd } from "@/lib/seo/catalog-json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProjects } from "@/config/projects";
import { marketForToken, type MarketQuote } from "@/lib/valid8/market";
import { stats } from "@/lib/valid8/queries";
import { sparkline } from "@/lib/valid8/format";
import { tokenLaunched } from "@/config/site";

const TITLE = "Quicksilver | Software on Base";
const DESCRIPTION =
  "Software on Base, tied to the tokens Quicksilver builds. Tripwire is live. Valid8 scores ERC-8004 agents.";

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
      if (!project.tokenAddress) return null;
      return Promise.race([
        marketForToken(project.tokenAddress),
        new Promise<MarketQuote | null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
    })
  );
  const live = await stats();
  const liveProjects = projects.filter((project) => project.status === "live").length;
  return (
    <div className="space-y-4">
      <JsonLdScript data={[websiteJsonLd({ description: DESCRIPTION }), organizationJsonLd(), catalogJsonLd()]} />
      <header>
        <h1 className="text-[20px] font-semibold tracking-tight">Software on Base, tied to the tokens we build.</h1>
      </header>
      <section className="grid grid-cols-2 gap-2 md:grid-cols-3">
        <Stat label="Projects live" value={String(liveProjects)} />
        {live.scored > 0 ? <Stat label="Valid8 agents scored" value={live.scored.toLocaleString("en-US")} /> : null}
        {tokenLaunched() && live.burned ? <Stat label="VLD8 burned" value={live.burned} /> : null}
      </section>
      <div className="overflow-x-auto rounded border border-[#1b222c]">
        <table className="w-full min-w-[880px] text-left text-[13px]">
          <thead className="bg-[#11161d] text-[12px] text-[#7d8590]">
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
        <div className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]">
          <h2 className="font-medium">{"What we're building"}</h2>
          <p className="mt-1 text-[#7d8590]">Tokens on Base.</p>
          <p className="text-[#7d8590]">Software tied to those tokens.</p>
          <p className="text-[#7d8590]">All of it on Base.</p>
        </div>
        <Link href="/tradelocker-trading-bot" className="rounded border border-[#1b222c] bg-[#0d1117] p-3 hover:border-[#4c8dff]">
          <h2 className="text-[14px] font-medium">TradeLocker Bot</h2>
          <p className="mt-1 text-[13px] text-[#7d8590]">Quant Protocol is still for sale. Pricing and Whop checkout are unchanged.</p>
        </Link>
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
    <div className="rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-[#7d8590]">{label}</p>
      <p className="font-mono text-[18px] tabular-nums">{value}</p>
    </div>
  );
}

function ProjectRow({
  project,
  quote,
}: {
  project: ReturnType<typeof getProjects>[number];
  quote: MarketQuote | null;
}) {
  const change = quote?.change24h;
  const up = change != null && change >= 0;
  const points = sparkline(quote?.spark ?? []);
  return (
    <tr className="border-t border-[#1b222c] hover:bg-[#11161d]">
      <td className="px-2 py-2">
        <div className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden><rect width="22" height="22" rx="4" fill="#11161d" stroke="#1b222c" /><text x="11" y="15" textAnchor="middle" fontSize="11" fill="#e6edf3">{project.name.slice(0, 1)}</text></svg>
          <div>
            <div className="font-medium">{project.name}</div>
            <div className="font-mono text-[11px] text-[#7d8590]">${project.ticker}</div>
          </div>
        </div>
      </td>
      <td className="px-2 py-2">
        <span className={project.status === "live" ? "text-[#22c55e]" : "text-[#7d8590]"}>
          {project.status === "live" ? "Live" : "Coming soon"}
        </span>
      </td>
      <td className="px-2 py-2 font-mono tabular-nums">{quote?.price ? `$${quote.price}` : "—"}</td>
      <td className={`px-2 py-2 font-mono tabular-nums ${change == null ? "text-[#7d8590]" : up ? "text-[#22c55e]" : "text-[#ef4444]"}`}>
        {change == null ? "—" : `${up ? "▲" : "▼"} ${Math.abs(change).toFixed(2)}%`}
      </td>
      <td className="px-2 py-2">
        {points ? (
          <svg width="96" height="28" aria-hidden>
            <polyline fill="none" stroke={up ? "#22c55e" : "#ef4444"} strokeWidth="1.4" points={points} />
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
            <a className="text-[#4c8dff]" href={`https://basescan.org/token/${project.tokenAddress}`}>Basescan</a>
          </span>
        ) : "—"}
      </td>
      <td className="px-2 py-2">
        <Link href={project.href} className="rounded border border-[#1b222c] px-2 py-1 text-[#4c8dff]">{project.status === "live" ? "Open" : "Explore Valid8"}</Link>
      </td>
    </tr>
  );
}
