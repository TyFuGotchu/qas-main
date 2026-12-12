import type { Client } from "@libsql/client";
import {
  discoverMaxAgentId,
  filterLiveRpcs,
  makePublicClient,
  readOwners,
  readTokenUris,
  rpcUrlsFromEnv,
} from "../../../packages/core/src/chain";
import { metaGet, metaSet } from "../../../packages/core/src/db";
import { logEvent } from "../../../packages/core/src/log";
import { hostOf, isJunkHost } from "../../../packages/core/src/probe";

function cleanText(value: string | null | undefined): string | null {
  if (value == null) return null;
  const cleaned = value.replace(/\u0000/g, "").trim();
  return cleaned.length ? cleaned : null;
}

async function upsertUri(db: Client, id: number, uri: string | null, owner: string | null, now: number): Promise<void> {
  uri = cleanText(uri);
  owner = cleanText(owner);
  const host = hostOf(uri);
  const junk = !uri || isJunkHost(host);
  await db.execute({
    sql: `INSERT INTO agents (
        agent_id, agent_uri, uri_host, owner, reg_status, first_seen, last_indexed
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(agent_id) DO UPDATE SET
        agent_uri = excluded.agent_uri,
        uri_host = excluded.uri_host,
        last_indexed = excluded.last_indexed,
        owner = CASE
          WHEN excluded.owner IS NOT NULL AND btrim(excluded.owner) <> '' THEN excluded.owner
          ELSE agents.owner
        END,
        reg_status = CASE
          WHEN agents.reg_status IN ('ok', 'junk') AND agents.last_probed_at IS NOT NULL THEN agents.reg_status
          ELSE excluded.reg_status
        END`,
    args: [id, uri, host, owner, junk ? "junk" : "pending", now, now],
  });
}

export async function backfillOwners(
  db: Client,
  deadline: number,
  now: () => number = Date.now,
  limit = 2000
): Promise<number> {
  if (now() >= deadline) return 0;
  const urls = await filterLiveRpcs(rpcUrlsFromEnv());
  if (urls.length === 0 || now() >= deadline) return 0;
  const client = makePublicClient(urls);
  const missing = await db.execute({
    sql: `SELECT agent_id FROM agents
      WHERE score IS NOT NULL
        AND (owner IS NULL OR btrim(owner) = '')
      ORDER BY score DESC NULLS LAST, agent_id ASC
      LIMIT ?`,
    args: [limit],
  });
  const ids = missing.rows.map((row) => Number(row.agent_id)).filter((id) => Number.isInteger(id));
  let updated = 0;
  for (let offset = 0; offset < ids.length; offset += 100) {
    if (now() >= deadline) break;
    const slice = ids.slice(offset, offset + 100);
    const owners = await readOwners(client, slice);
    const statements = owners
      .filter((row): row is { id: number; owner: string } => Boolean(row.owner))
      .map((row) => ({
        sql: "UPDATE agents SET owner = ? WHERE agent_id = ? AND (owner IS NULL OR btrim(owner) = '')",
        args: [cleanText(row.owner), row.id],
      }));
    if (statements.length === 0) continue;
    await db.batch(statements, "write");
    updated += statements.length;
  }
  return updated;
}

export async function markBulkHosts(db: Client, threshold = 500): Promise<number> {
  await db.execute(
    `UPDATE agents SET bulk_group = NULL
     WHERE bulk_group IS NOT NULL
       AND agent_id IN (
         SELECT agent_id FROM (
           SELECT agent_id, ROW_NUMBER() OVER (PARTITION BY lower(btrim(uri_host)) ORDER BY agent_id ASC) AS rn
           FROM agents
           WHERE uri_host IS NOT NULL AND btrim(uri_host) <> ''
         ) oldest
         WHERE rn <= 3
       )`
  );
  const result = await db.execute({
    sql: `UPDATE agents SET bulk_group = uri_host
      WHERE uri_host IN (
        SELECT uri_host FROM agents
        WHERE uri_host IS NOT NULL AND uri_host != ''
        GROUP BY uri_host
        HAVING COUNT(*) > ?
      )
      AND agent_id NOT IN (
        SELECT agent_id FROM (
          SELECT agent_id, ROW_NUMBER() OVER (PARTITION BY lower(btrim(uri_host)) ORDER BY agent_id ASC) AS rn
          FROM agents
          WHERE uri_host IS NOT NULL AND btrim(uri_host) <> ''
        ) oldest
        WHERE rn <= 3
      )`,
    args: [threshold],
  });
  return Number(result.rowsAffected);
}

/**
 * Index a slice of agent ids and persist the cursor.
 * Order: newest 20,000, then ids 0-50,000, then the rest descending.
 * Stops when `deadline` is reached so a tick can resume.
 */
export async function indexSlice(
  db: Client,
  deadline: number,
  now: () => number = Date.now,
  maxIds = Number.POSITIVE_INFINITY
): Promise<number> {
  if (now() >= deadline) return 0;
  const urls = await filterLiveRpcs(rpcUrlsFromEnv());
  if (urls.length === 0) {
    logEvent("indexer_no_rpc");
    return 0;
  }
  const client = makePublicClient(urls);
  const cachedMax = await metaGet(db, "max_agent_id");
  const cachedAt = Number(await metaGet(db, "max_agent_checked_at") ?? 0);
  let maxId = cachedMax == null ? -1 : Number(cachedMax);
  if (maxId < 0 || now() / 1000 - cachedAt > 3600) {
    maxId = await discoverMaxAgentId(client);
    await metaSet(db, "max_agent_id", String(maxId));
    await metaSet(db, "max_agent_checked_at", String(Math.floor(now() / 1000)));
    logEvent("indexer_max_id", { maxId });
  }
  if (maxId < 0) return 0;

  let phase = (await metaGet(db, "index_phase")) ?? "newest";
  let cursor = Number((await metaGet(db, "index_cursor")) ?? (phase === "newest" ? maxId : 0));
  let indexed = 0;
  const stamp = Math.floor(now() / 1000);

  while (now() < deadline) {
    let ids: number[] = [];
    if (phase === "newest") {
      const floor = Math.max(0, maxId - 20_000);
      const start = Number.isFinite(cursor) ? cursor : maxId;
      for (let id = start; id >= floor && ids.length < 120; id--) ids.push(id);
      if (ids.length === 0) {
        phase = "head";
        cursor = 0;
        await metaSet(db, "index_phase", phase);
        await metaSet(db, "index_cursor", "0");
        continue;
      }
    } else if (phase === "head") {
      const start = Number.isFinite(cursor) ? cursor : 0;
      for (let id = start; id <= 50_000 && id <= maxId && ids.length < 120; id++) ids.push(id);
      if (ids.length === 0) {
        phase = "tail";
        cursor = Math.max(0, maxId - 20_000);
        await metaSet(db, "index_phase", phase);
        await metaSet(db, "index_cursor", String(cursor));
        continue;
      }
    } else {
      const ceiling = Math.max(0, maxId - 20_000);
      const start = Number.isFinite(cursor) ? cursor : ceiling;
      for (let id = Math.min(start, ceiling); id > 50_000 && ids.length < 120; id--) ids.push(id);
      if (ids.length === 0) {
        await metaSet(db, "index_phase", "done");
        logEvent("indexer_caught_up", { maxId });
        break;
      }
    }

    const rows = await readTokenUris(client, ids);
    const owners = await readOwners(client, ids);
    const ownerById = new Map(owners.map((row) => [row.id, row.owner]));
    for (const row of rows) await upsertUri(db, row.id, row.uri, ownerById.get(row.id) ?? null, stamp);
    indexed += rows.length;
    if (indexed >= maxIds) break;
    const last = ids[ids.length - 1];
    cursor = phase === "head" ? last + 1 : last - 1;
    await metaSet(db, "index_phase", phase);
    await metaSet(db, "index_cursor", String(cursor));
    if (indexed % 600 === 0) logEvent("indexer_progress", { phase, cursor, indexed });
  }
  return indexed;
}
