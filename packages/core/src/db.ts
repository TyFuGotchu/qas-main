import { createClient, type Client, type InArgs } from "@libsql/client";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

let singleton: Client | null = null;

function defaultMigrationsDir(): string {
  const besideSource = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");
  if (existsSync(besideSource)) return besideSource;
  return join(process.cwd(), "packages", "core", "migrations");
}

export function dbPathFromUrl(url: string): string | null {
  if (!url.startsWith("file:")) return null;
  const path = url.slice("file:".length).replace(/^\/+/, "");
  if (/^[A-Za-z]:/.test(path)) return path;
  return join(process.cwd(), path);
}

export function openDatabase(url = process.env.DB_URL || "file:./data/validation.db"): Client {
  if (singleton) return singleton;
  const filePath = dbPathFromUrl(url);
  if (filePath) mkdirSync(dirname(filePath), { recursive: true });
  singleton = createClient({
    url,
    authToken: process.env.DB_AUTH_TOKEN || undefined,
  });
  return singleton;
}

/** Test helper. Production code keeps one client for the process. */
export function setDatabaseForTests(client: Client | null): void {
  singleton = client;
}

export async function migrate(db: Client, migrationsDir?: string): Promise<string[]> {
  try {
    await db.execute("PRAGMA journal_mode = WAL");
  } catch {
    // Remote libSQL rejects some PRAGMAs. Local files still get WAL.
  }
  try {
    await db.execute("PRAGMA busy_timeout = 5000");
  } catch {
    // Same as above.
  }
  await db.execute(
    "CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)"
  );
  const dir = migrationsDir ?? defaultMigrationsDir();
  const files = existsSync(dir)
    ? ["001_init.sql"].filter((name) => existsSync(join(dir, name)))
    : [];
  const applied: string[] = [];
  for (const name of files) {
    const id = name.replace(/\.sql$/, "");
    const existing = await db.execute({
      sql: "SELECT id FROM schema_migrations WHERE id = ?",
      args: [id],
    });
    if (existing.rows.length > 0) continue;
    const sql = readFileSync(join(dir, name), "utf8");
    const statements = sql
      .split(/;\s*(?:\r?\n|$)/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0 && !part.startsWith("--"));
    await db.batch(
      [
        ...statements.map((statement) => ({ sql: statement, args: [] as InArgs })),
        {
          sql: "INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)",
          args: [id, Math.floor(Date.now() / 1000)],
        },
      ],
      "write"
    );
    applied.push(id);
  }
  return applied;
}

export async function metaGet(db: Client, key: string): Promise<string | null> {
  const result = await db.execute({ sql: "SELECT value FROM meta WHERE key = ?", args: [key] });
  const value = result.rows[0]?.value;
  return value == null ? null : String(value);
}

export async function metaSet(db: Client, key: string, value: string): Promise<void> {
  await db.execute({
    sql: "INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    args: [key, value],
  });
}

export interface Lease {
  owner: string;
  until: number;
}

export async function acquireLease(
  db: Client,
  owner: string,
  ttlSeconds: number,
  now = Math.floor(Date.now() / 1000)
): Promise<boolean> {
  const until = now + ttlSeconds;
  const value = JSON.stringify({ owner, until } satisfies Lease);
  const result = await db.execute({
    sql: `INSERT INTO meta (key, value) VALUES ('worker_lease', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
      WHERE CAST(json_extract(meta.value, '$.until') AS INTEGER) <= ?
         OR json_extract(meta.value, '$.owner') = ?
         OR json_extract(meta.value, '$.until') IS NULL`,
    args: [value, now, owner],
  });
  return Number(result.rowsAffected) > 0;
}

export async function releaseLease(db: Client, owner: string): Promise<void> {
  const current = await metaGet(db, "worker_lease");
  if (!current) return;
  try {
    const lease = JSON.parse(current) as Lease;
    if (lease.owner !== owner) return;
  } catch {
    return;
  }
  await db.execute({ sql: "DELETE FROM meta WHERE key = ?", args: ["worker_lease"] });
}

export async function checkpoint(db: Client, key: string, value: string): Promise<void> {
  await metaSet(db, key, value);
}
