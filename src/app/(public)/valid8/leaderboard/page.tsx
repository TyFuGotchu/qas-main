import type { Metadata } from "next";
import Link from "next/link";
import { FirstRun } from "@/components/valid8/FirstRun";
import { DISCLAIMER } from "@/config/brand";
import { pageMetadata } from "@/lib/seo/metadata";
import { ago, num } from "@/lib/valid8/format";
import { leaderboard, stats } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 Leaderboard | ERC-8004 Scores",
  description: "Highest Valid8 health scores for ERC-8004 agents on Base, ranked by score, then checks, uptime, and latency.",
  path: "/valid8/leaderboard",
});

const TABS = [
  { id: "all", label: "All time" },
  { id: "week", label: "This week" },
  { id: "newest", label: "Newest validated" },
];

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const raw = searchParams.tab;
  const tab = (Array.isArray(raw) ? raw[0] : raw) || "all";
  const kind = TABS.some((item) => item.id === tab) ? tab : "all";
  const [rows, live] = await Promise.all([leaderboard(kind), stats()]);
  if (live.indexed === 0) {
    return (
      <div className="space-y-3">
        <h1 className="text-[28px] font-bold text-white">Valid8 leaderboard</h1>
        <p className="mt-1 text-[12px] text-[#7d8590]">tiebreak: checks, uptime, speed</p>
        <FirstRun />
      </div>
    );
  }
  return (
    <div>
      <h1 className="text-[28px] font-bold text-white">Valid8 leaderboard</h1>
      <p className="mt-1 text-[12px] text-[#7d8590]">tiebreak: checks, uptime, speed</p>
      <p className="mt-1 text-[13px] text-[#7d8590]">Duplicate cards are hidden. At most three agents from one host or card template are ranked. Junk is excluded. Rank change needs a prior score, so new rows show no arrow.</p>
      <div className="mt-3 flex gap-2 text-[13px]">
        {TABS.map((item) => (
          <Link key={item.id} href={`/valid8/leaderboard?tab=${item.id}`} className={item.id === kind ? "text-[#4c8dff]" : "text-[#7d8590]"} aria-current={item.id === kind ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto rounded border border-[#1b222c]">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="bg-[#11161d] text-[12px] text-[#7d8590]">
            <tr>
              <th className="px-2 py-2 font-medium">#</th>
              <th className="px-2 py-2 font-medium">Agent</th>
              <th className="px-2 py-2 font-medium">Score</th>
              <th className="px-2 py-2 font-medium">Uptime</th>
              <th className="px-2 py-2 font-medium">Latency</th>
              <th className="px-2 py-2 font-medium">Checked</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="px-3 py-6 text-[#7d8590]">No agents match.</td></tr>}
            {rows.map((agent, index) => (
              <tr key={agent.agent_id} className="border-t border-[#1b222c] hover:bg-[#11161d]">
                <td className="px-2 py-1.5 font-mono tabular-nums">{index + 1}</td>
                <td className="px-2 py-1.5">
                  <Link className="text-[#4c8dff]" href={`/valid8/agents/${agent.agent_id}`}>{agent.name || `Agent ${agent.agent_id}`}</Link>
                  {agent.founding ? <span className="ml-1 text-[#eab308]">★</span> : null}
                </td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{num(agent.score)} <span className="text-[#7d8590]">{agent.status_label}</span></td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{agent.uptime_7d == null ? "—" : `${num(agent.uptime_7d)}%`}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{agent.latency_ms == null ? "—" : `${agent.latency_ms} ms`}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums text-[#7d8590]">{ago(agent.last_probed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] text-[#7d8590]">{DISCLAIMER}</p>
    </div>
  );
}
