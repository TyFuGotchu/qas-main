import { writeFileSync } from "node:fs";
import { migrate, openDatabase } from "../packages/core/src/db";
import { logEvent } from "../packages/core/src/log";
import { probeAgent } from "../packages/core/src/probe";
import { indexSlice, markBulkHosts } from "../apps/worker/src/indexer";
import { liveFetcher, persistProbe } from "../apps/worker/src/probe-queue";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function count(db: ReturnType<typeof openDatabase>, sql: string): Promise<number> {
  const result = await db.execute(sql);
  const value = result.rows[0] ? Object.values(result.rows[0])[0] : 0;
  return Number(value ?? 0);
}

async function main() {
  const db = openDatabase();
  await migrate(db);
  if (!process.argv.includes("--report-only")) {
  const started = Date.now();
  const indexDeadline = started + 25 * 60 * 1000;
  let indexed = 0;
  while (Date.now() < indexDeadline) {
    const withUris = await count(db, "SELECT COUNT(*) AS c FROM agents WHERE agent_uri IS NOT NULL AND length(agent_uri) > 0");
    if (withUris >= 15_000) break;
    const batch = await indexSlice(db, Math.min(indexDeadline, Date.now() + 45_000), Date.now, 15_000);
    indexed += batch;
    const uris = await count(db, "SELECT COUNT(*) AS c FROM agents WHERE agent_uri IS NOT NULL AND length(agent_uri) > 0");
    logEvent("seed_index", { indexed, uris });
    if (batch === 0) break;
  }
  const bulkRows = await markBulkHosts(db);
  logEvent("seed_bulk_marked", { rows: bulkRows });

  const nonBulk = await db.execute(
    `SELECT agent_id, agent_uri, uri_host FROM agents
     WHERE agent_uri IS NOT NULL AND length(agent_uri) > 0
       AND reg_status != 'junk' AND bulk_group IS NULL AND last_probed_at IS NULL
     ORDER BY agent_id DESC LIMIT 2000`
  );
  const hosts = await db.execute(
    `SELECT uri_host FROM agents WHERE bulk_group IS NOT NULL GROUP BY uri_host`
  );
  const samples: Array<{ agent_id: number; agent_uri: string; uri_host: string | null }> = [];
  for (const host of hosts.rows) {
    const rows = await db.execute({
      sql: `SELECT agent_id, agent_uri, uri_host FROM agents
        WHERE uri_host = ? AND last_probed_at IS NULL
        ORDER BY agent_id DESC LIMIT 25`,
      args: [String(host.uri_host)],
    });
    for (const row of rows.rows) {
    const raw = row as unknown as { agent_id: number; agent_uri: string; uri_host: string | null };
    samples.push(raw);
  }
  }
  const queue = [...nonBulk.rows, ...samples].map((row) => ({
    id: Number(row.agent_id),
    uri: String(row.agent_uri),
    host: String(row.uri_host ?? ""),
  }));

  const fetcher = liveFetcher();
  const nextHostAt = new Map<string, number>();
  let scored = 0;
  const probeDeadline = Date.now() + 40 * 60 * 1000;
  let cursor = 0;
  async function worker() {
    for (;;) {
      if (Date.now() >= probeDeadline || scored >= 1500) return;
      const item = queue[cursor];
      cursor += 1;
      if (!item) return;
      const wait = Math.max(0, (nextHostAt.get(item.host) ?? 0) - Date.now());
      nextHostAt.set(item.host, Date.now() + wait + 5000);
      if (wait > 0) await sleep(wait);
      try {
        const result = await probeAgent({
          agentId: item.id,
          agentURI: item.uri,
          probedAt: Math.floor(Date.now() / 1000),
          fetcher,
        });
        await persistProbe(db, item.id, result);
        scored += 1;
        if (scored % 25 === 0) logEvent("seed_probe", { scored, id: item.id, score: result.score.score });
      } catch (error) {
        logEvent("seed_probe_failed", { id: item.id, message: error instanceof Error ? error.message : "error" });
      }
    }
  }
  await Promise.all(Array.from({ length: 12 }, () => worker()));
  }

  const discovered = await count(db, "SELECT COUNT(*) AS c FROM agents");
  const withUris = await count(db, "SELECT COUNT(*) AS c FROM agents WHERE agent_uri IS NOT NULL AND length(agent_uri) > 0");
  const junk = await count(db, "SELECT COUNT(*) AS c FROM agents WHERE reg_status = 'junk'");
  const scoredCount = await count(db, "SELECT COUNT(*) AS c FROM agents WHERE last_probed_at IS NOT NULL");
  const bulk = await db.execute(
    `SELECT uri_host, COUNT(*) AS c FROM agents WHERE bulk_group IS NOT NULL GROUP BY uri_host ORDER BY c DESC`
  );
  const histogram = await db.execute(
    `SELECT
      SUM(CASE WHEN score >= 80 THEN 1 ELSE 0 END) AS healthy,
      SUM(CASE WHEN score >= 50 AND score < 80 THEN 1 ELSE 0 END) AS degraded,
      SUM(CASE WHEN score > 0 AND score < 50 THEN 1 ELSE 0 END) AS poor,
      SUM(CASE WHEN score = 0 OR score IS NULL THEN 1 ELSE 0 END) AS unreachable
     FROM agents WHERE last_probed_at IS NOT NULL`
  );
  const protocols = await db.execute(
    `SELECT
      SUM(CASE WHEN protocols LIKE '%mcp%' THEN 1 ELSE 0 END) AS mcp,
      SUM(CASE WHEN protocols LIKE '%a2a%' THEN 1 ELSE 0 END) AS a2a,
      SUM(CASE WHEN protocols LIKE '%web%' OR protocols LIKE '%openapi%' THEN 1 ELSE 0 END) AS web
     FROM agents WHERE last_probed_at IS NOT NULL AND reg_status != 'junk'`
  );
  const latency = await db.execute(
    `SELECT latency_ms FROM agents WHERE latency_ms IS NOT NULL AND reg_status != 'junk' ORDER BY latency_ms`
  );
  const latencies = latency.rows.map((row) => Number(row.latency_ms)).filter((n) => Number.isFinite(n));
  const p50 = latencies.length ? latencies[Math.floor(latencies.length / 2)] : null;
  const top = await db.execute(
    `SELECT agent_id, name, score, status_label, uri_host FROM agents
     WHERE reg_status = 'ok' AND bulk_group IS NULL AND score IS NOT NULL
     ORDER BY score DESC, latency_ms ASC LIMIT 20`
  );
  const nonJunkScored = await count(
    db,
    "SELECT COUNT(*) AS c FROM agents WHERE last_probed_at IS NOT NULL AND reg_status != 'junk'"
  );
  const denom = Math.max(1, nonJunkScored);
  const proto = protocols.rows[0] ?? {};
  const hist = histogram.rows[0] ?? {};
  const lines = [
    "# SEED_REPORT",
    "",
    `Generated ${new Date().toISOString()}. Read-only Base mainnet. No transaction was sent.`,
    "",
    `- Ids discovered: ${discovered}`,
    `- Ids with URIs: ${withUris}`,
    `- Junk: ${junk}`,
    `- Agents scored: ${scoredCount}`,
    `- Bulk hosts: ${bulk.rows.length}`,
    "",
    "## Bulk hosts",
    "",
    ...bulk.rows.map((row) => `- ${row.uri_host}: ${row.c}`),
    "",
    "## Score histogram (scored agents)",
    "",
    `- Healthy (>=80): ${hist.healthy ?? 0}`,
    `- Degraded (50-79): ${hist.degraded ?? 0}`,
    `- Poor (1-49): ${hist.poor ?? 0}`,
    `- Unreachable: ${hist.unreachable ?? 0}`,
    "",
    "## Protocols among non-junk scored agents",
    "",
    `- MCP: ${proto.mcp ?? 0} (${((Number(proto.mcp ?? 0) / denom) * 100).toFixed(1)}%)`,
    `- A2A: ${proto.a2a ?? 0} (${((Number(proto.a2a ?? 0) / denom) * 100).toFixed(1)}%)`,
    `- Web or OpenAPI: ${proto.web ?? 0} (${((Number(proto.web ?? 0) / denom) * 100).toFixed(1)}%)`,
    `- p50 latency ms: ${p50 ?? "—"}`,
    "",
    "## Top 20 non-bulk",
    "",
    ...top.rows.map((row, index) => `${index + 1}. #${row.agent_id} ${row.name || "(unnamed)"} score ${row.score} ${row.status_label} ${row.uri_host}`),
    "",
    "On-chain publishing was not run. COMPANION_ADDRESS is unset and this session does not send mainnet transactions.",
    "",
  ];
  writeFileSync("SEED_REPORT.md", lines.join("\n"));
  logEvent("seed_done", { discovered, withUris, junk, scored: scoredCount });
  await db.close();
}

main().catch((error: unknown) => {
  logEvent("seed_failed", { message: error instanceof Error ? error.message : "error" });
  process.exitCode = 1;
});
