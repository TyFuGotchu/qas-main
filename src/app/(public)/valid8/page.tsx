import type { Metadata } from "next";
import Link from "next/link";
import { FollowOnX } from "@/components/brand/FollowOnX";
import { FirstRun } from "@/components/valid8/FirstRun";
import { TokenChip } from "@/components/valid8/TokenChip";
import { BRAND_SUBTITLE, DISCLAIMER, TICKER_DISPLAY } from "@/config/brand";
import { launchAt, launchReached, tokenAddress, tokenPhase, X_TYFU_URL } from "@/config/site";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { valid8AppJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { OverviewBoard, type BoardAgent } from "@/components/valid8/OverviewBoard";
import { OfficialLinks } from "@/components/valid8/OfficialLinks";
import { agentIndexLine, formatLaunchEt, formatLaunchUtc, scoredLine } from "@/lib/valid8/format";
import { leaderboard, listAgents, stats, type AgentRow } from "@/lib/valid8/queries";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Valid8: AI Agent Health Scores on Base | ERC-8004",
  description:
    "Valid8 scores ERC-8004 AI agents on Base. Public health scores, badges, an API, and MCP.",
  path: "/valid8",
  kind: "valid8",
});

function toBoard(agent: AgentRow): BoardAgent {
  return {
    agent_id: agent.agent_id,
    name: agent.name,
    score: agent.score,
    status_label: agent.status_label,
    uptime_7d: agent.uptime_7d,
    last_probed_at: agent.last_probed_at,
    protocols: agent.protocols,
    latency_ms: agent.latency_ms,
  };
}

export default async function Valid8Page() {
  let live = { indexed: 0, scored: 0, healthy: 0, burned: null as string | null };
  let top: AgentRow[] = [];
  let recent: AgentRow[] = [];
  let fresh: AgentRow[] = [];
  let unavailable = false;
  try {
    const [statsRow, all, newest, listed] = await Promise.all([
      stats(),
      leaderboard("all"),
      leaderboard("newest"),
      listAgents({ sort: "id", page: 1 }),
    ]);
    live = statsRow;
    top = all;
    recent = newest;
    fresh = listed.rows;
  } catch {
    unavailable = true;
  }
  const phase = tokenPhase();
  const address = tokenAddress();
  const launch = launchAt();
  const empty = live.indexed === 0;
  return (
    <div className="space-y-3">
      <JsonLdScript data={valid8AppJsonLd()} />
      <header>
        <h1 className="text-[28px] font-bold tracking-tight text-white">Valid8: AI agent health scores on Base</h1>
        <p className="mt-1 max-w-2xl text-[13px] text-[var(--qs-muted)]">
          {BRAND_SUBTITLE}. A public technical-health checker for ERC-8004 agents on Base. Scores, badges, a token-gated API, and an MCP server.
        </p>
        {unavailable ? null : (
          <p className="mt-2 text-[13px] text-white">
            {agentIndexLine(live.indexed)}
            <span className="text-[var(--qs-muted)]"> · {scoredLine(live.scored)}</span>
          </p>
        )}
      </header>
      <OfficialLinks />
      {unavailable ? <p className="qs-panel px-3 py-2 text-[13px] text-[var(--qs-muted)]">The index is refreshing. Try again in a moment.</p> : null}
      <TokenStatus phase={phase} address={address} launch={launch} />
      {unavailable || empty ? (
        unavailable ? null : <FirstRun />
      ) : (
        <OverviewBoard
          top={top.slice(0, 15).map(toBoard)}
          recent={recent.slice(0, 15).map(toBoard)}
          fresh={fresh.slice(0, 15).map(toBoard)}
          rows={top.map(toBoard)}
        />
      )}
      {!empty && (
        <>
          <ol className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <li className="qs-panel p-3 text-[13px]"><span className="qs-label">01</span> Read the agent registration from the ERC-8004 Identity Registry on Base.</li>
            <li className="qs-panel p-3 text-[13px]"><span className="qs-label">02</span> Probe the declared endpoints for liveness and protocol conformance.</li>
            <li className="qs-panel p-3 text-[13px]"><span className="qs-label">03</span> Publish the score, the evidence hash, and an embeddable badge.</li>
          </ol>
          <p className="flex flex-wrap items-center gap-3">
            <Link href="/valid8/agents" className="qs-btn">Add the trust badge to your agent</Link>
            <Link href="/valid8/leaderboard" className="qs-link text-[13px]">Leaderboard</Link>
          </p>
        </>
      )}
      {!empty && <p className="text-[12px] text-[var(--qs-muted)]">{DISCLAIMER}</p>}
    </div>
  );
}

function TokenStatus({ phase, address, launch }: { phase: ReturnType<typeof tokenPhase>; address: string; launch: string }) {
  if (phase === "live" && address) {
    return (
      <div className="qs-panel space-y-2 px-3 py-2 text-[13px]">
        <p>{TICKER_DISPLAY} is live on Base. Tiers follow the current balance.</p>
        <TokenChip address={address} />
        <FollowOnX href={X_TYFU_URL} />
      </div>
    );
  }
  if (phase === "minted" && address) {
    return (
      <div className="qs-panel space-y-2 px-3 py-2 text-[13px]">
        <p>{TICKER_DISPLAY} is minted on Base. Public launch coming soon.</p>
        <p className="font-mono tabular-nums text-[var(--qs-muted)]">
          {formatLaunchEt(launch)}. {formatLaunchUtc(launch)}.
        </p>
        <p className="text-[var(--qs-muted)]">Reads and badges stay free.</p>
        <TokenChip address={address} />
        <p className="flex flex-wrap items-center gap-3">
          <FollowOnX href={X_TYFU_URL} />
          {launchReached() ? null : (
            <Link href="/valid8/waitlist" className="qs-link">Get notified when Valid8 opens</Link>
          )}
        </p>
      </div>
    );
  }
  return (
    <div className="qs-panel space-y-2 px-3 py-2 text-[13px]">
      <p>Token not launched yet. Reads and badges stay free.</p>
      <p className="flex flex-wrap items-center gap-3">
        <FollowOnX href={X_TYFU_URL} />
        {launchReached() ? null : (
          <Link href="/valid8/waitlist" className="qs-link">Get notified when Valid8 opens</Link>
        )}
      </p>
    </div>
  );
}


