import type { Metadata } from "next";
import Link from "next/link";
import { FollowOnX } from "@/components/brand/FollowOnX";
import { FirstRun } from "@/components/valid8/FirstRun";
import { TokenChip } from "@/components/valid8/TokenChip";
import { BRAND, BRAND_SUBTITLE, DISCLAIMER, TICKER_DISPLAY } from "@/config/brand";
import { launchAt, tokenAddress, tokenLaunched, tokenPhase, X_TYFU_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatLaunchEt, formatLaunchUtc, ago, num } from "@/lib/valid8/format";
import { stats, topAgents } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 | the Validation Layer",
  description:
    "Valid8 scores ERC-8004 agents on Base with public technical health checks, badges, an API, and MCP.",
  path: "/valid8",
});

export default async function Valid8Page() {
  const [live, leaders] = await Promise.all([stats(), topAgents(10)]);
  const healthyPct = live.scored > 0 ? Math.round((live.healthy / live.scored) * 100) : null;
  const phase = tokenPhase();
  const address = tokenAddress();
  const launch = launchAt();
  const empty = live.indexed === 0;
  return (
    <div className="space-y-4">
      <header>
        <p className="font-mono text-[12px] uppercase tracking-wider text-[#7d8590]">{BRAND_SUBTITLE}</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight">{BRAND}</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-[#7d8590]">
          A public technical-health checker for ERC-8004 agents on Base. Scores, badges, a token-gated API, and an MCP server.
        </p>
      </header>
      <section className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="Agents indexed" value={live.indexed.toLocaleString("en-US")} />
        <Stat label="Agents scored" value={live.scored.toLocaleString("en-US")} />
        <Stat label="Healthy" value={healthyPct == null ? "—" : `${healthyPct}%`} />
        <Stat label={`${TICKER_DISPLAY} burned`} value={tokenLaunched() && live.burned ? live.burned : "—"} />
      </section>
      <TokenStatus phase={phase} address={address} launch={launch} />
      {empty ? (
        <FirstRun />
      ) : (
        <section className="rounded border border-[#1b222c] bg-[#0d1117]">
          <div className="flex items-center justify-between border-b border-[#1b222c] px-3 py-2">
            <h2 className="text-[14px] font-medium">Top scored</h2>
            <Link href="/valid8/leaderboard" className="text-[13px] text-[#4c8dff]">Leaderboard</Link>
          </div>
          <table className="w-full text-left text-[13px]">
            <thead className="text-[12px] text-[#7d8590]">
              <tr>
                <th className="px-3 py-2 font-medium">Agent</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Checked</th>
              </tr>
            </thead>
            <tbody>
              {leaders.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-[#7d8590]">No scored agents yet.</td>
                </tr>
              )}
              {leaders.map((agent) => (
                <tr key={agent.agent_id} className="border-t border-[#1b222c] hover:bg-[#11161d]">
                  <td className="px-3 py-2">
                    <Link href={`/valid8/agents/${agent.agent_id}`} className="text-[#4c8dff]">{agent.name || `#${agent.agent_id}`}</Link>
                  </td>
                  <td className="px-3 py-2 font-mono tabular-nums">{num(agent.score)}</td>
                  <td className="px-3 py-2">{agent.status_label || "—"}</td>
                  <td className="px-3 py-2 font-mono tabular-nums text-[#7d8590]">{ago(agent.last_probed_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {!empty && (
        <>
          <ol className="grid gap-2 md:grid-cols-3">
            <li className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]"><span className="font-mono text-[#7d8590]">01</span> Read the agent registration from the ERC-8004 Identity Registry on Base.</li>
            <li className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]"><span className="font-mono text-[#7d8590]">02</span> Probe the declared endpoints for liveness and protocol conformance.</li>
            <li className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]"><span className="font-mono text-[#7d8590]">03</span> Publish the score, the evidence hash, and an embeddable badge.</li>
          </ol>
          <p>
            <Link href="/valid8/agents" className="inline-flex rounded bg-[#4c8dff] px-3 py-1.5 text-[13px] text-[#07090c]">Add the trust badge to your agent</Link>
          </p>
        </>
      )}
      {!empty && <p className="text-[12px] text-[#7d8590]">{DISCLAIMER}</p>}
    </div>
  );
}

function TokenStatus({ phase, address, launch }: { phase: ReturnType<typeof tokenPhase>; address: string; launch: string }) {
  if (phase === "live" && address) {
    return (
      <div className="space-y-2 rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2 text-[13px]">
        <p>{TICKER_DISPLAY} is live on Base. Tiers follow the current balance.</p>
        <TokenChip address={address} />
        <FollowOnX href={X_TYFU_URL} />
      </div>
    );
  }
  if (phase === "minted" && address) {
    return (
      <div className="space-y-2 rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2 text-[13px]">
        <p>{TICKER_DISPLAY} is minted on Base. Public launch coming soon.</p>
        <p className="font-mono tabular-nums text-[#7d8590]">
          {formatLaunchEt(launch)}. {formatLaunchUtc(launch)}.
        </p>
        <p className="text-[#7d8590]">Reads and badges stay free.</p>
        <TokenChip address={address} />
        <p className="flex flex-wrap items-center gap-3">
          <FollowOnX href={X_TYFU_URL} />
          <Link href="/valid8/waitlist" className="text-[#4c8dff]">Get notified when Valid8 opens</Link>
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-2 rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2 text-[13px]">
      <p>Token not launched yet. Reads and badges stay free.</p>
      <p className="flex flex-wrap items-center gap-3">
        <FollowOnX href={X_TYFU_URL} />
        <Link href="/valid8/waitlist" className="text-[#4c8dff]">Get notified when Valid8 opens</Link>
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-[#7d8590]">{label}</p>
      <p className="font-mono text-[20px] tabular-nums">{value}</p>
    </div>
  );
}
