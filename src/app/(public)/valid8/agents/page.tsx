import type { Metadata } from "next";
import Link from "next/link";
import { FirstRun } from "@/components/valid8/FirstRun";
import { DISCLAIMER } from "@/config/brand";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { agentsDatasetJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { agentIndexLine, ago, num, scoredLine } from "@/lib/valid8/format";
import { listAgents, stats, type AgentQuery, type AgentRow } from "@/lib/valid8/queries";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "ERC-8004 Agent Index on Base | Valid8",
  description: "Searchable index of ERC-8004 agents on Base, with Valid8 health scores, status, and uptime.",
  path: "/valid8/agents",
  kind: "valid8",
});

function queryFrom(params: Record<string, string | string[] | undefined>): AgentQuery {
  const one = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const min = Number(one("minScore"));
  return {
    q: one("q") || undefined,
    protocol: one("protocol") || undefined,
    status: one("status") || undefined,
    minScore: Number.isFinite(min) && one("minScore") ? min : undefined,
    founding: one("founding") === "1",
    x402: one("x402") === "1",
    includeBulk: one("include") === "1",
    sort: one("sort") || "score",
    page: Math.max(1, Number(one("page") || 1)),
  };
}

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const query = queryFrom(searchParams);
  let rows: AgentRow[] = [];
  let total = 0;
  let live = { indexed: 0, scored: 0 };
  try {
    const [listed, statsRow] = await Promise.all([listAgents(query), stats()]);
    rows = listed.rows;
    total = listed.total;
    live = statsRow;
  } catch {
    return (
      <div className="space-y-3">
        <h1 className="text-[28px] font-bold text-white">ERC-8004 agents on Base</h1>
        <p className="text-[13px] text-[#7d8590]">The index is refreshing. Try again in a moment.</p>
      </div>
    );
  }
  const page = query.page ?? 1;
  const pages = Math.max(1, Math.ceil(total / 50));
  if (live.indexed === 0) {
    return (
      <div className="space-y-3">
        <JsonLdScript data={agentsDatasetJsonLd()} />
        <h1 className="text-[28px] font-bold text-white">ERC-8004 agents on Base</h1>
        <FirstRun />
      </div>
    );
  }
  return (
    <div>
      <JsonLdScript data={agentsDatasetJsonLd()} />
      <h1 className="text-[28px] font-bold text-white">ERC-8004 agents on Base</h1>
      <p className="mt-1 text-[13px] text-white">
        {agentIndexLine(live.indexed)}
        <span className="text-[#7d8590]"> · {scoredLine(live.scored)}</span>
      </p>
      <p className="mt-1 text-[13px] text-[#7d8590]">{total.toLocaleString("en-US")} matching. Duplicate registrations are hidden. Junk and unscored rows are hidden unless included.</p>
      <form className="mt-3 flex flex-wrap gap-2 text-[13px]" action="/valid8/agents">
        <input name="q" aria-label="Search agents" defaultValue={query.q} placeholder="Name, id, owner, host" className="rounded border border-[#1b222c] bg-[#0d1117] px-2 py-1" />
        <select name="protocol" aria-label="Protocol" defaultValue={query.protocol ?? ""} className="rounded border border-[#1b222c] bg-[#0d1117] px-2 py-1">
          <option value="">Protocol</option>
          <option value="mcp">MCP</option>
          <option value="a2a">A2A</option>
          <option value="web">Web</option>
          <option value="openapi">OpenAPI</option>
        </select>
        <select name="status" aria-label="Status" defaultValue={query.status ?? ""} className="rounded border border-[#1b222c] bg-[#0d1117] px-2 py-1">
          <option value="">Status</option>
          <option>Healthy</option>
          <option>Degraded</option>
          <option>Poor</option>
          <option>Unreachable</option>
        </select>
        <input name="minScore" aria-label="Minimum score" defaultValue={query.minScore ?? ""} inputMode="numeric" placeholder="Min score" className="w-24 rounded border border-[#1b222c] bg-[#0d1117] px-2 py-1 font-mono tabular-nums" />
        <label className="flex items-center gap-1"><input type="checkbox" name="founding" value="1" defaultChecked={query.founding} /> Founding</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="x402" value="1" defaultChecked={query.x402} /> x402</label>
        <label className="flex items-center gap-1"><input type="checkbox" name="include" value="1" defaultChecked={query.includeBulk} /> Include junk and unscored</label>
        <input type="hidden" name="sort" value={query.sort} />
        <button className="rounded bg-[#4c8dff] px-2 py-1 text-[#07090c]" type="submit">Filter</button>
      </form>
      <div className="mt-3 overflow-x-auto rounded border border-[#1b222c]">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="sticky top-0 bg-[#11161d] text-[12px] text-[#7d8590]">
            <tr>
              <Th href={sortHref(query, "id")} label="Agent" />
              <th scope="col" className="px-2 py-2 font-medium">Protocol</th>
              <Th href={sortHref(query, "score")} label="Score" />
              <th scope="col" className="px-2 py-2 font-medium">Status</th>
              <Th href={sortHref(query, "latency")} label="Latency" />
              <Th href={sortHref(query, "uptime")} label="Uptime 7d" />
              <Th href={sortHref(query, "checked")} label="Checked" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-6 text-[#7d8590]">No agents match.</td></tr>
            )}
            {rows.map((agent) => (
              <tr key={agent.agent_id} className="border-t border-[#1b222c] hover:bg-[#11161d]">
                <td className="px-2 py-1.5">
                  <Link className="text-[#4c8dff] underline decoration-[#4c8dff] underline-offset-2" href={`/valid8/agents/${agent.agent_id}`}>{agent.name || `Agent ${agent.agent_id}`}</Link>
                  <span className="ml-2 font-mono text-[11px] tabular-nums text-[#7d8590]">#{agent.agent_id}</span>
                  {agent.founding ? <span className="ml-2 text-[11px] text-[#eab308]">★</span> : null}
                </td>
                <td className="px-2 py-1.5 font-mono text-[11px] text-[#7d8590]">{agent.protocols || "—"}{agent.x402 ? " x402" : ""}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{num(agent.score)}</td>
                <td className="px-2 py-1.5">{agent.status_label || "—"}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{agent.latency_ms == null ? "—" : `${agent.latency_ms} ms`}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums">{agent.uptime_7d == null ? "—" : `${num(agent.uptime_7d)}%`}</td>
                <td className="px-2 py-1.5 font-mono tabular-nums text-[#7d8590]">{ago(agent.last_probed_at)}{agent.onchain_tx ? " ✓" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex gap-3 text-[13px]">
        {page > 1 && <Link className="text-[#4c8dff] underline underline-offset-2" href={pageHref(query, page - 1)}>Previous</Link>}
        <span className="font-mono tabular-nums text-[#7d8590]">{page} / {pages}</span>
        {page < pages && <Link className="text-[#4c8dff] underline underline-offset-2" href={pageHref(query, page + 1)}>Next</Link>}
      </p>
      <p className="mt-3 text-[12px] text-[#7d8590]">{DISCLAIMER}</p>
    </div>
  );
}

function Th({ href, label }: { href: string; label: string }) {
  return <th scope="col" className="px-2 py-2 font-medium"><Link href={href} className="underline decoration-[#4c8dff] underline-offset-2 hover:text-[#4c8dff]">{label}</Link></th>;
}

function sortHref(query: AgentQuery, sort: string): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.protocol) params.set("protocol", query.protocol);
  if (query.status) params.set("status", query.status);
  if (query.minScore != null) params.set("minScore", String(query.minScore));
  if (query.founding) params.set("founding", "1");
  if (query.x402) params.set("x402", "1");
  if (query.includeBulk) params.set("include", "1");
  params.set("sort", sort);
  return `/valid8/agents?${params.toString()}`;
}

function pageHref(query: AgentQuery, page: number): string {
  const href = sortHref(query, query.sort || "score");
  return `${href}&page=${page}`;
}
