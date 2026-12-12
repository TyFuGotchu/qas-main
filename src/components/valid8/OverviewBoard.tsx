"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ago, num } from "@/lib/valid8/format";

export interface BoardAgent {
  agent_id: number;
  name: string;
  score: number | null;
  status_label: string | null;
  uptime_7d: number | null;
  last_probed_at: number | null;
  protocols: string;
  latency_ms?: number | null;
}

const WINDOWS = [
  { id: "1h", label: "1h", seconds: 3600 },
  { id: "6h", label: "6h", seconds: 6 * 3600 },
  { id: "24h", label: "24h", seconds: 24 * 3600 },
  { id: "7d", label: "7d", seconds: 7 * 24 * 3600 },
] as const;

type WindowId = (typeof WINDOWS)[number]["id"];
type SortKey = "rank" | "score" | "uptime" | "checks" | "checked";

function checksOf(agent: BoardAgent): number {
  return agent.protocols.split(/[,\s]+/).filter(Boolean).length;
}

function healthy(agent: BoardAgent): boolean {
  return (agent.status_label ?? "").toLowerCase() === "healthy";
}

export function OverviewBoard({
  top,
  recent,
  fresh,
  rows,
}: {
  top: BoardAgent[];
  recent: BoardAgent[];
  fresh: BoardAgent[];
  rows: BoardAgent[];
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        <HighlightCard title="Top Scored" rows={top} />
        <HighlightCard title="Recently Validated" rows={recent} />
        <HighlightCard title="New Agents" rows={fresh} />
      </div>
      <AgentTable rows={rows} />
    </div>
  );
}

function HighlightCard({ title, rows }: { title: string; rows: BoardAgent[] }) {
  const pageSize = 5;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, pages - 1);
  const slice = rows.slice(safePage * pageSize, safePage * pageSize + pageSize);
  return (
    <section className="qs-panel p-3">
      <h2 className="text-[14px] font-semibold text-white">{title}</h2>
      <ul className="mt-2 space-y-1.5">
        {slice.length === 0 && <li className="text-[12px] text-[var(--qs-muted)]">None yet.</li>}
        {slice.map((agent) => {
          const up = healthy(agent) || (agent.score ?? 0) >= 70;
          return (
            <li key={agent.agent_id} className="flex items-center gap-2">
              <Avatar id={agent.agent_id} name={agent.name} />
              <Link href={`/valid8/agents/${agent.agent_id}`} className="min-w-0 flex-1 truncate text-[13px] text-white hover:text-[var(--qs-accent-2)]">
                {agent.name || `#${agent.agent_id}`}
              </Link>
              <span className={`shrink-0 text-[12px] font-bold tabular-nums ${up ? "qs-pos" : "qs-neg"}`}>
                {up ? "▲" : "▼"} {num(agent.score)}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex justify-center gap-1" role="tablist" aria-label={`${title} pages`}>
        {Array.from({ length: pages }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${title} page ${index + 1}`}
            aria-current={index === safePage ? "true" : undefined}
            onClick={() => setPage(index)}
            className={`h-1.5 w-1.5 rounded-full ${index === safePage ? "bg-[var(--qs-accent)]" : "bg-[var(--qs-border)]"}`}
          />
        ))}
      </div>
    </section>
  );
}

function AgentTable({ rows }: { rows: BoardAgent[] }) {
  const [windowId, setWindowId] = useState<WindowId>("7d");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterOpen, setFilterOpen] = useState(false);
  const [status, setStatus] = useState<"all" | "healthy" | "risk">("all");
  const [minScore, setMinScore] = useState("");

  const visible = useMemo(() => {
    const now = Math.floor(Date.now() / 1000);
    const span = WINDOWS.find((item) => item.id === windowId)?.seconds ?? 7 * 24 * 3600;
    const floor = Number(minScore);
    const filtered = rows.filter((agent) => {
      if (agent.last_probed_at != null && now - agent.last_probed_at > span) return false;
      if (agent.last_probed_at == null && windowId !== "7d") return false;
      if (status === "healthy" && !healthy(agent)) return false;
      if (status === "risk" && healthy(agent)) return false;
      if (Number.isFinite(floor) && minScore !== "" && (agent.score ?? -1) < floor) return false;
      return true;
    });
    const ranked = filtered.map((agent, index) => ({ agent, index }));
    ranked.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "rank") return (a.index - b.index) * dir;
      if (sortKey === "score") {
        const scoreDiff = ((a.agent.score ?? -1) - (b.agent.score ?? -1)) * dir;
        if (scoreDiff !== 0) return scoreDiff;
        const checksDiff = checksOf(b.agent) - checksOf(a.agent);
        if (checksDiff !== 0) return checksDiff;
        const uptimeDiff = (b.agent.uptime_7d ?? -1) - (a.agent.uptime_7d ?? -1);
        if (uptimeDiff !== 0) return uptimeDiff;
        const latencyDiff = (a.agent.latency_ms ?? Number.POSITIVE_INFINITY) - (b.agent.latency_ms ?? Number.POSITIVE_INFINITY);
        if (latencyDiff !== 0) return latencyDiff;
        return a.index - b.index;
      }
      const value = (agent: BoardAgent) => {
        if (sortKey === "uptime") return agent.uptime_7d ?? -1;
        if (sortKey === "checks") return checksOf(agent);
        if (sortKey === "checked") return agent.last_probed_at ?? 0;
        return agent.score ?? -1;
      };
      return (value(a.agent) - value(b.agent)) * dir;
    });
    return ranked.map((item) => item.agent);
  }, [rows, windowId, sortKey, sortDir, status, minScore]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir(key === "rank" ? "asc" : "desc");
  }

  return (
    <section className="qs-panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--qs-border)] px-3 py-2">
        <div className="flex rounded-lg border border-[var(--qs-border)] p-0.5" role="group" aria-label="Timeframe">
          {WINDOWS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setWindowId(item.id)}
              className={`rounded-md px-2 py-1 text-[12px] font-semibold ${windowId === item.id ? "bg-[#8B5CF6]/20 text-white" : "text-[var(--qs-muted)]"}`}
              aria-pressed={windowId === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className="qs-btn ml-auto" onClick={() => setFilterOpen((open) => !open)} aria-expanded={filterOpen}>
          Filter
        </button>
      </div>
      {filterOpen && (
        <div className="flex flex-wrap items-end gap-3 border-b border-[var(--qs-border)] px-3 py-2">
          <label className="text-[12px] text-[var(--qs-muted)]">
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as "all" | "healthy" | "risk")}
              className="mt-1 block rounded-lg border border-[var(--qs-border)] bg-[var(--qs-bg)] px-2 py-1 text-[13px] text-white"
            >
              <option value="all">All</option>
              <option value="healthy">Healthy</option>
              <option value="risk">Risk</option>
            </select>
          </label>
          <label className="text-[12px] text-[var(--qs-muted)]">
            Min score
            <input
              value={minScore}
              onChange={(event) => setMinScore(event.target.value.replace(/[^\d.]/g, "").slice(0, 6))}
              inputMode="decimal"
              className="mt-1 block w-24 rounded-lg border border-[var(--qs-border)] bg-[var(--qs-bg)] px-2 py-1 text-[13px] text-white"
            />
          </label>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead className="text-[11px] uppercase tracking-wide text-[var(--qs-muted)]">
            <tr>
              <SortHead label="Rank" onClick={() => toggleSort("rank")} />
              <th className="px-3 py-2 font-medium">Agent</th>
              <SortHead label="Score" onClick={() => toggleSort("score")} />
              <th className="px-3 py-2 font-medium">Status</th>
              <SortHead label="Uptime" onClick={() => toggleSort("uptime")} />
              <SortHead label="Checks" onClick={() => toggleSort("checks")} />
              <SortHead label="Last checked" onClick={() => toggleSort("checked")} />
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-4 text-[var(--qs-muted)]">No agents in this window.</td>
              </tr>
            )}
            {visible.map((agent, index) => (
              <tr key={agent.agent_id} className="border-t border-[var(--qs-border)] hover:bg-[var(--qs-panel-2)]">
                <td className="px-3 py-2 font-bold tabular-nums text-white">{index + 1}</td>
                <td className="px-3 py-2">
                  <Link href={`/valid8/agents/${agent.agent_id}`} className="flex items-center gap-2 text-white hover:text-[var(--qs-accent-2)]">
                    <Avatar id={agent.agent_id} name={agent.name} />
                    <span className="truncate">{agent.name || `#${agent.agent_id}`}</span>
                  </Link>
                </td>
                <td className="px-3 py-2"><ScoreBadge score={agent.score} /></td>
                <td className="px-3 py-2"><StatusPill label={agent.status_label} /></td>
                <td className={`px-3 py-2 font-bold tabular-nums ${agent.uptime_7d != null && agent.uptime_7d >= 90 ? "qs-pos" : agent.uptime_7d != null ? "qs-warn" : "text-[var(--qs-muted)]"}`}>
                  {agent.uptime_7d == null ? "—" : `${num(agent.uptime_7d)}%`}
                </td>
                <td className="px-3 py-2 font-bold tabular-nums text-white">{checksOf(agent)}</td>
                <td className="px-3 py-2 tabular-nums text-[var(--qs-muted)]">{ago(agent.last_probed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SortHead({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <th className="px-3 py-2 font-medium">
      <button type="button" onClick={onClick} className="uppercase tracking-wide hover:text-white">
        {label}
      </button>
    </th>
  );
}

function Avatar({ id, name }: { id: number; name: string }) {
  const hues = ["#8B5CF6", "#A78BFA", "#22C55E", "#F59E0B", "#EF4444", "#38BDF8"];
  const color = hues[Math.abs(id) % hues.length];
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#0B0B14]" style={{ background: color }} aria-hidden>
      {(name || String(id)).slice(0, 1).toUpperCase()}
    </span>
  );
}

function ScoreBadge({ score }: { score: number | null }) {
  const tone = score == null ? "var(--qs-muted)" : score >= 80 ? "var(--qs-up)" : score >= 50 ? "var(--qs-warn)" : "var(--qs-down)";
  return (
    <span className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[12px] font-bold tabular-nums" style={{ color: tone, borderColor: tone }}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
        <path d="M6 1.1 10.2 2.8v3.2c0 2.1-1.7 3.6-4.2 4.8C3.5 9.6 1.8 8.1 1.8 6V2.8L6 1.1Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      {num(score)}
    </span>
  );
}

function StatusPill({ label }: { label: string | null }) {
  if (!label) return <span className="text-[var(--qs-muted)]">—</span>;
  const ok = label.toLowerCase() === "healthy";
  const warn = /warn|degrad|slow/i.test(label);
  const tone = ok ? "qs-pos" : warn ? "qs-warn" : "qs-neg";
  return <span className={`qs-pill ${tone}`}>{label}</span>;
}
