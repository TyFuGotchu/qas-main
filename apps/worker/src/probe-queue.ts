import type { Client } from "@libsql/client";
import { USER_AGENT } from "../../../packages/core/src/constants";
import { metaGet } from "../../../packages/core/src/db";
import { logEvent } from "../../../packages/core/src/log";
import { probeAgent, type ProbeFetcher } from "../../../packages/core/src/probe";
import { leaderboardStatement, publicPayload } from "../../../packages/core/src/ranking";
import { safeFetch } from "../../../packages/core/src/ssrf";

export function liveFetcher(): ProbeFetcher {
  return async (url, init) => {
    const started = Date.now();
    try {
      const response = await safeFetch(
        url,
        {
          method: init?.method ?? "GET",
          headers: init?.headers,
          body: init?.body,
          timeoutMs: 8000,
        },
        USER_AGENT
      );
      return {
        status: response.status,
        body: response.body,
        headers: response.headers,
        latencyMs: Date.now() - started,
        tlsOk: response.tlsOk,
        finalUrl: response.finalUrl,
      };
    } catch (error) {
      return {
        status: 0,
        body: "",
        headers: {},
        latencyMs: Date.now() - started,
        tlsOk: false,
        error: error instanceof Error ? error.message : "fetch_failed",
      };
    }
  };
}

async function historyFor(db: Client, agentId: number): Promise<boolean[]> {
  const since = Math.floor(Date.now() / 1000) - 7 * 24 * 3600;
  const rows = await db.execute({
    sql: "SELECT ok FROM probes WHERE agent_id = ? AND probed_at >= ? ORDER BY probed_at ASC",
    args: [agentId, since],
  });
  return rows.rows.map((row) => Number(row.ok) === 1);
}

export async function persistProbe(
  db: Client,
  agentId: number,
  probed: Awaited<ReturnType<typeof probeAgent>>
): Promise<void> {
  const now = probed.evidence.probedAt;
  const live = probed.score.breakdown.liveness === 25 ? 1 : 0;
  await db.batch(
    [
      {
        sql: `INSERT INTO probes (agent_id, probed_at, ok, latency_ms, protocol, measurements_json)
          VALUES (?, ?, ?, ?, ?, ?)`,
        args: [
          agentId,
          now,
          live,
          probed.score.breakdown.latency,
          probed.protocols[0] ?? "none",
          JSON.stringify(publicPayload(probed.evidence.measurements)),
        ],
      },
      {
        sql: `INSERT INTO scores (agent_id, probed_at, score, status_label, breakdown_json, response_hash, rubric)
          VALUES (?, ?, ?, ?, ?, ?, 'rubric-v1')`,
        args: [
          agentId,
          now,
          probed.score.score,
          probed.score.status,
          JSON.stringify(probed.score.breakdown),
          probed.responseHash,
        ],
      },
      {
        sql: `INSERT INTO evidence (response_hash, body_json, created_at) VALUES (?, ?, ?)
          ON CONFLICT(response_hash) DO NOTHING`,
        args: [probed.responseHash, JSON.stringify(probed.evidence), now],
      },
      {
        sql: `UPDATE agents SET
          name = ?, description = ?, reg_status = ?, services_json = ?, x402 = ?,
          protocols = ?, score = ?, status_label = ?, last_probed_at = ?,
          latency_ms = ?, opt_out = ?, uptime_7d = (
            SELECT AVG(ok) * 100 FROM probes
            WHERE agent_id = ? AND probed_at >= ?
          )
          WHERE agent_id = ?`,
        args: [
          probed.name,
          probed.description,
          probed.regStatus,
          JSON.stringify(publicPayload(probed.evidence.measurements)),
          probed.x402 ? 1 : 0,
          probed.protocols.join(","),
          probed.score.score,
          probed.score.status,
          now,
          probed.latencyMs == null || !Number.isFinite(probed.latencyMs) ? null : Math.round(probed.latencyMs),
          probed.optOut ? 1 : 0,
          agentId,
          now - 7 * 24 * 3600,
          agentId,
        ],
      },
    ],
    "write"
  );
}

async function markDegraded(db: Client, agentId: number, now: () => number): Promise<void> {
  const stamp = Math.floor(now() / 1000);
  try {
    await db.execute({
      sql: "UPDATE agents SET status_label = 'Degraded', last_probed_at = ? WHERE agent_id = ?",
      args: [stamp, agentId],
    });
  } catch (error) {
    logEvent("probe_degraded_failed", {
      agentId,
      message: error instanceof Error ? error.message : "error",
    });
  }
}

async function probeOne(
  db: Client,
  agentId: number,
  uri: string,
  fetcher: ProbeFetcher,
  now: () => number
): Promise<boolean> {
  const stamp = Math.floor(now() / 1000);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      probeAgent({
        agentId,
        agentURI: uri,
        probedAt: stamp,
        historyLiveness: await historyFor(db, agentId),
        fetcher,
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), 12_000);
      }),
    ]);
    await persistProbe(db, agentId, result);
    return true;
  } catch (error) {
    logEvent("probe_failed", {
      agentId,
      message: error instanceof Error ? error.message : "error",
    });
    await markDegraded(db, agentId, now);
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function runPool(
  items: Array<{ agentId: number; uri: string }>,
  concurrency: number,
  deadline: number,
  now: () => number,
  worker: (item: { agentId: number; uri: string }) => Promise<boolean>
): Promise<{ ok: number; attempted: Set<number> }> {
  let cursor = 0;
  let ok = 0;
  const attempted = new Set<number>();
  const lanes = Math.min(concurrency, items.length);
  await Promise.all(
    Array.from({ length: lanes }, async () => {
      while (cursor < items.length && now() < deadline) {
        const item = items[cursor];
        cursor += 1;
        attempted.add(item.agentId);
        if (await worker(item)) ok += 1;
      }
    })
  );
  return { ok, attempted };
}

/**
 * Re-probe the current public top 100 on every tick.
 * Score updates can pull a new row into the top 100, so a later pass
 * probes anyone still older than this tick. A row the deadline skips is
 * marked Degraded instead of keeping the previous result.
 */
export async function probeTopRanked(
  db: Client,
  deadline: number,
  now: () => number = Date.now,
  concurrency = 8,
  onlyBefore?: number
): Promise<number> {
  if (now() >= deadline) return 0;
  const tickStart = onlyBefore ?? Math.floor(now() / 1000);
  const fetcher = liveFetcher();
  let probed = 0;
  let selected = 0;
  for (let pass = 0; pass < 3 && now() < deadline; pass += 1) {
    const listed = await db.execute(leaderboardStatement("agent_id, agent_uri, last_probed_at", "all"));
    const todo = listed.rows
      .map((row) => ({
        agentId: Number(row.agent_id),
        uri: String(row.agent_uri ?? ""),
        probedAt: row.last_probed_at == null ? 0 : Number(row.last_probed_at),
      }))
      .filter((row) => (onlyBefore != null || pass > 0 ? row.probedAt < tickStart : true))
      .sort((left, right) => left.probedAt - right.probedAt);
    if (pass === 0) selected = todo.length;
    if (todo.length === 0) break;
    const { ok, attempted } = await runPool(todo, concurrency, deadline, now, async (item) => {
      if (!item.uri) {
        await markDegraded(db, item.agentId, now);
        return false;
      }
      return probeOne(db, item.agentId, item.uri, fetcher, now);
    });
    probed += ok;
    for (const item of todo) {
      if (!attempted.has(item.agentId)) await markDegraded(db, item.agentId, now);
    }
  }
  logEvent("probe_top", { selected, probed, staleOnly: onlyBefore != null });
  return probed;
}

/**
 * Probe due jobs, then agents that have never been probed.
 * On-demand rows in `jobs` are first. Stops at `deadline`.
 */
export async function probeQueued(
  db: Client,
  deadline: number,
  now: () => number = Date.now,
  limit = 40
): Promise<number> {
  if (now() >= deadline) return 0;
  const fetcher = liveFetcher();
  let probed = 0;
  const jobs = await db.execute({
    sql: `SELECT id, agent_id FROM jobs
      WHERE status = 'queued' AND kind = 'ondemand' AND run_after <= ?
      ORDER BY priority DESC, id ASC LIMIT 20`,
    args: [Math.floor(now() / 1000)],
  });
  const agents = await db.execute({
    sql: `SELECT agent_id, agent_uri FROM agents
      WHERE last_probed_at IS NULL AND opt_out = 0 AND reg_status != 'junk'
        AND (
          bulk_group IS NULL
          OR agent_id IN (
            SELECT agent_id FROM (
              SELECT agent_id, ROW_NUMBER() OVER (PARTITION BY lower(btrim(uri_host)) ORDER BY agent_id ASC) AS rn
              FROM agents
              WHERE uri_host IS NOT NULL AND btrim(uri_host) <> ''
            ) oldest
            WHERE rn <= 3
          )
        )
      ORDER BY agent_id DESC
      LIMIT ?`,
    args: [limit],
  });
  const todo: Array<{ agentId: number; uri: string; jobId: number | null }> = [];
  for (const job of jobs.rows) {
    const agentId = Number(job.agent_id);
    const row = await db.execute({
      sql: "SELECT agent_uri FROM agents WHERE agent_id = ?",
      args: [agentId],
    });
    const uri = String(row.rows[0]?.agent_uri ?? "");
    if (uri) todo.push({ agentId, uri, jobId: Number(job.id) });
  }
  for (const row of agents.rows) {
    todo.push({ agentId: Number(row.agent_id), uri: String(row.agent_uri ?? ""), jobId: null });
  }
  for (const item of todo) {
    if (now() >= deadline) break;
    if (!item.uri) continue;
    const recent = await metaGet(db, `probed:${item.agentId}`);
    const stamp = Math.floor(now() / 1000);
    if (recent && stamp - Number(recent) < 600) continue;
    try {
      const result = await probeAgent({
        agentId: item.agentId,
        agentURI: item.uri,
        probedAt: stamp,
        historyLiveness: await historyFor(db, item.agentId),
        fetcher,
      });
      await persistProbe(db, item.agentId, result);
      if (item.jobId != null) {
        await db.execute({
          sql: "UPDATE jobs SET status = 'done', updated_at = ? WHERE id = ?",
          args: [stamp, item.jobId],
        });
      }
      probed += 1;
    } catch (error) {
      logEvent("probe_failed", {
        agentId: item.agentId,
        message: error instanceof Error ? error.message : "error",
      });
      await markDegraded(db, item.agentId, now);
      if (item.jobId != null) {
        await db.execute({
          sql: "UPDATE jobs SET status = 'error', last_error = ?, updated_at = ? WHERE id = ?",
          args: [error instanceof Error ? error.message : "error", stamp, item.jobId],
        });
      }
    }
  }
  return probed;
}
