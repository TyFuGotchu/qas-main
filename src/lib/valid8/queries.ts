import { CANONICAL_PREDICATE, SCORED_PREDICATE, leaderboardStatement, migrate, nameHitsBlocklist, openDatabase, visibilityCte } from "@valid8/core";
import type { Client } from "@libsql/client";
import { remember } from "@/lib/valid8/cache";

let ready: Promise<Client> | null = null;

export function database(): Promise<Client> {
  if (!ready) {
    ready = (async () => {
      const client = openDatabase();
      await migrate(client);
      return client;
    })();
  }
  return ready;
}

export function safeText(value: unknown, max = 180): string {
  if (value == null) return "";
  return String(value)
    .replace(/[<>&]/g, " ")
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export interface AgentRow {
  agent_id: number;
  name: string;
  description: string;
  owner: string;
  uri_host: string;
  agent_uri: string;
  score: number | null;
  status_label: string | null;
  latency_ms: number | null;
  uptime_7d: number | null;
  last_probed_at: number | null;
  founding: number;
  protocols: string;
  x402: number;
  onchain_tx: string | null;
  bulk_group: string | null;
  reg_status: string;
  opt_out: number;
}

function mapAgent(row: Record<string, unknown>): AgentRow {
  const num = (key: string): number | null => {
    const value = row[key];
    if (value == null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };
  return {
    agent_id: Number(row.agent_id),
    name: safeText(row.name, 80),
    description: safeText(row.description, 280),
    owner: safeText(row.owner, 64),
    uri_host: safeText(row.uri_host, 120),
    agent_uri: safeText(row.agent_uri, 300),
    score: num("score"),
    status_label: safeText(row.status_label, 32) || null,
    latency_ms: num("latency_ms"),
    uptime_7d: num("uptime_7d"),
    last_probed_at: num("last_probed_at"),
    founding: Number(row.founding ?? 0),
    protocols: safeText(row.protocols, 80),
    x402: Number(row.x402 ?? 0),
    onchain_tx: row.onchain_tx ? safeText(row.onchain_tx, 80) : null,
    bulk_group: row.bulk_group ? safeText(row.bulk_group, 120) : null,
    reg_status: safeText(row.reg_status, 32) || "pending",
    opt_out: Number(row.opt_out ?? 0),
  };
}

const COLUMNS = `agent_id, name, description, owner, uri_host, agent_uri, score, status_label, latency_ms, uptime_7d, last_probed_at, founding, protocols, x402, onchain_tx, bulk_group, reg_status, opt_out`;

export async function getAgent(id: number): Promise<AgentRow | null> {
  const db = await database();
  const result = await db.execute({ sql: `SELECT ${COLUMNS} FROM agents WHERE agent_id = ?`, args: [id] });
  const row = result.rows[0];
  return row ? mapAgent(row as unknown as Record<string, unknown>) : null;
}

export type AgentGate =
  | { kind: "missing" }
  | { kind: "redirect"; id: number }
  | { kind: "hidden" }
  | { kind: "ok"; agent: AgentRow };

/** Public agent read. Duplicate ids redirect to the kept id. Profane names stay hidden. */
export async function resolveAgent(id: number): Promise<AgentGate> {
  const db = await database();
  const result = await db.execute({
    sql: `${visibilityCte()},
      ranked AS (
        SELECT ${COLUMNS}, profane, uri_key,
          MIN(agent_id) OVER (PARTITION BY uri_key) AS uri_keep,
          MIN(agent_id) OVER (PARTITION BY endpoint_key) AS ep_keep
        FROM canon
      )
      SELECT ${COLUMNS}, profane, uri_key, uri_keep, ep_keep
      FROM ranked WHERE agent_id = ?`,
    args: [id],
  });
  const row = result.rows[0] as Record<string, unknown> | undefined;
  if (!row) return { kind: "missing" };
  const self = Number(row.agent_id);
  const uriKey = String(row.uri_key ?? "");
  const uriKeep = Number(row.uri_keep);
  const epKeep = Number(row.ep_keep);
  if (!uriKey.startsWith("id:") && Number.isInteger(uriKeep) && uriKeep !== self) {
    return { kind: "redirect", id: uriKeep };
  }
  if (Number.isInteger(epKeep) && epKeep !== self) {
    return { kind: "redirect", id: epKeep };
  }
  const name = String(row.name ?? "");
  if (Number(row.profane) === 1 || nameHitsBlocklist(name)) return { kind: "hidden" };
  return { kind: "ok", agent: mapAgent(row) };
}

export interface AgentQuery {
  q?: string;
  protocol?: string;
  minScore?: number;
  status?: string;
  founding?: boolean;
  x402?: boolean;
  includeBulk?: boolean;
  sort?: string;
  page?: number;
}

function agentCacheKey(query: AgentQuery): string {
  return [
    query.q ?? "",
    query.protocol ?? "",
    query.status ?? "",
    query.minScore ?? "",
    query.founding ? "1" : "0",
    query.x402 ? "1" : "0",
    query.includeBulk ? "1" : "0",
    query.sort ?? "score",
    query.page ?? 1,
  ].join("|");
}

export function listAgents(query: AgentQuery): Promise<{ rows: AgentRow[]; total: number }> {
  return remember(`agents:${agentCacheKey(query)}`, () => loadAgents(query));
}

async function loadAgents(query: AgentQuery): Promise<{ rows: AgentRow[]; total: number }> {
  const db = await database();
  const where: string[] = [query.includeBulk ? `${CANONICAL_PREDICATE} AND profane = 0` : SCORED_PREDICATE];
  const args: Array<string | number> = [];
  if (query.protocol) {
    where.push("protocols LIKE ?");
    args.push(`%${query.protocol.slice(0, 20)}%`);
  }
  if (query.minScore != null && Number.isFinite(query.minScore)) {
    where.push("score >= ?");
    args.push(query.minScore);
  }
  if (query.status) {
    where.push("status_label = ?");
    args.push(query.status.slice(0, 32));
  }
  if (query.founding) where.push("founding = 1");
  if (query.x402) where.push("x402 = 1");
  if (query.q) {
    const q = query.q.slice(0, 80);
    if (/^\d+$/.test(q)) {
      where.push("agent_id = ?");
      args.push(Number(q));
    } else {
      where.push("(name LIKE ? OR owner LIKE ? OR uri_host LIKE ?)");
      const like = `%${q}%`;
      args.push(like, like, like);
    }
  }
  const clause = `WHERE ${where.join(" AND ")}`;
  const sortMap: Record<string, string> = {
    score: "score DESC NULLS LAST, check_count DESC, uptime_7d DESC NULLS LAST, latency_ms ASC NULLS LAST, agent_id ASC",
    latency: "latency_ms ASC NULLS LAST",
    uptime: "uptime_7d DESC NULLS LAST",
    checked: "last_probed_at DESC NULLS LAST",
    id: "agent_id DESC",
  };
  const order = sortMap[query.sort ?? "score"] ?? sortMap.score;
  const page = Math.max(1, query.page ?? 1);
  const offset = (page - 1) * 50;
  const totalRow = await db.execute({
    sql: `${visibilityCte()} SELECT COUNT(*) AS c FROM canon ${clause}`,
    args,
  });
  const total = Number(totalRow.rows[0]?.c ?? 0);
  const result = await db.execute({
    sql: `${visibilityCte()} SELECT ${COLUMNS} FROM canon ${clause} ORDER BY ${order} LIMIT 50 OFFSET ?`,
    args: [...args, offset],
  });
  const rows = result.rows
    .map((row) => mapAgent(row as unknown as Record<string, unknown>))
    .filter((row) => !nameHitsBlocklist(row.name));
  return { rows, total };
}

export function leaderboard(kind: string): Promise<AgentRow[]> {
  const tab = kind === "week" || kind === "newest" ? kind : "all";
  return remember(`leaderboard:${tab}`, () => loadLeaderboard(tab));
}

async function loadLeaderboard(tab: string): Promise<AgentRow[]> {
  const db = await database();
  const since = Math.floor(Date.now() / 1000) - 7 * 24 * 3600;
  const result = await db.execute({
    sql: leaderboardStatement(COLUMNS, tab as "all" | "week" | "newest"),
    args: tab === "week" ? [since] : [],
  });
  return result.rows.map((row) => mapAgent(row as unknown as Record<string, unknown>));
}

export async function scoreHistory(agentId: number, days: number): Promise<Array<{ t: number; score: number }>> {
  const db = await database();
  const since = Math.floor(Date.now() / 1000) - days * 24 * 3600;
  const result = await db.execute({
    sql: "SELECT probed_at, score FROM scores WHERE agent_id = ? AND probed_at >= ? ORDER BY probed_at ASC",
    args: [agentId, since],
  });
  return result.rows.map((row) => ({ t: Number(row.probed_at), score: Number(row.score) }));
}

export function stats(): Promise<{
  indexed: number;
  scored: number;
  healthy: number;
  burned: string | null;
}> {
  return remember("stats", loadStats);
}

async function loadStats(): Promise<{
  indexed: number;
  scored: number;
  healthy: number;
  burned: string | null;
}> {
  const db = await database();
  const counts = await db.execute(
    `${visibilityCte()}
     SELECT
       (SELECT COUNT(*) FROM agents) AS indexed,
       (SELECT COUNT(*) FROM canon WHERE ${SCORED_PREDICATE}) AS scored,
       (SELECT COUNT(*) FROM canon WHERE ${SCORED_PREDICATE} AND status_label = 'Healthy') AS healthy`
  );
  const burned = await db.execute("SELECT amount FROM burn_totals ORDER BY updated_at DESC LIMIT 1");
  const row = counts.rows[0] ?? {};
  return {
    indexed: Number(row.indexed ?? 0),
    scored: Number(row.scored ?? 0),
    healthy: Number(row.healthy ?? 0),
    burned: burned.rows[0]?.amount == null ? null : String(burned.rows[0].amount),
  };
}

export async function topAgents(limit = 10): Promise<AgentRow[]> {
  const rows = await leaderboard("all");
  return rows.slice(0, limit);
}

/** Canonical scored agents. Exact card duplicates are omitted. */
export async function sitemapAgents(): Promise<Array<{ agent_id: number; last_probed_at: number | null }>> {
  const db = await database();
  const result = await db.execute(
    `${visibilityCte()} SELECT agent_id, last_probed_at FROM canon WHERE ${SCORED_PREDICATE} ORDER BY agent_id ASC`
  );
  return result.rows.map((row) => ({
    agent_id: Number(row.agent_id),
    last_probed_at: row.last_probed_at == null ? null : Number(row.last_probed_at),
  }));
}

export async function evidenceByHash(hash: string): Promise<string | null> {
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) return null;
  const db = await database();
  const result = await db.execute({
    sql: "SELECT body_json FROM evidence WHERE response_hash = ?",
    args: [hash.toLowerCase()],
  });
  const body = result.rows[0]?.body_json;
  return body == null ? null : String(body);
}

export function dash(value: number | null | undefined, digits = 0): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return digits > 0 ? value.toFixed(digits) : String(Math.round(value));
}
