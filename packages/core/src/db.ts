import { createClient, type Client, type InArgs, type InStatement, type ResultSet } from "@libsql/client";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Pool, type PoolClient, type QueryResult } from "pg";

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

function isPostgres(db: Client): boolean {
  return (db as Client & { dialect?: string }).dialect === "postgres";
}

/** Turn SQLite `?` placeholders into `$1` without rewriting quoted text or comments. */
export function translateSqlPlaceholders(sql: string): string {
  let out = "";
  let count = 0;
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    if (char === "'" || char === '"') {
      out += char;
      i += 1;
      while (i < sql.length) {
        const next = sql[i];
        out += next;
        if (next === char) {
          if (sql[i + 1] === char) {
            out += sql[i + 1];
            i += 2;
            continue;
          }
          break;
        }
        i += 1;
      }
      continue;
    }
    if (char === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") {
        out += sql[i];
        i += 1;
      }
      i -= 1;
      continue;
    }
    if (char === "?") {
      count += 1;
      out += `$${count}`;
      continue;
    }
    out += char;
  }
  return out;
}

function leaseConflictSql(dialect: "postgres" | "sqlite"): string {
  const until =
    dialect === "postgres" ? "(meta.value::json->>'until')" : "json_extract(meta.value, '$.until')";
  const owner =
    dialect === "postgres" ? "(meta.value::json->>'owner')" : "json_extract(meta.value, '$.owner')";
  return `INSERT INTO meta (key, value) VALUES ('worker_lease', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
      WHERE CAST(${until} AS INTEGER) <= ?
         OR ${owner} = ?
         OR ${until} IS NULL`;
}

function databaseUrl(explicit?: string): string {
  const value = (explicit ?? process.env["DATABASE_URL"] ?? "").trim();
  if (!value) throw new Error("DATABASE_URL is required");
  if (value.startsWith("file:") || value.startsWith("libsql:")) {
    throw new Error("Valid8 storage is Postgres. file: and libsql: URLs are not used.");
  }
  if (!/^postgres(ql)?:/i.test(value)) {
    throw new Error("DATABASE_URL must be a postgres connection string");
  }
  return value;
}

function redactDatabaseError(error: unknown): Error {
  const message = error instanceof Error ? error.message : "database error";
  const clean = message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://***");
  const next = new Error(clean);
  if (error instanceof Error && error.stack) {
    next.stack = error.stack.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://***");
  }
  return next;
}

function normalizeArgs(args: InArgs | undefined): unknown[] {
  if (args == null) return [];
  if (!Array.isArray(args)) {
    throw new Error("Valid8 Postgres statements take positional arguments");
  }
  return args.map((value) => (value === undefined ? null : value));
}

function makeResult(columns: string[], rows: ResultSet["rows"], rowsAffected: number): ResultSet {
  return {
    columns,
    columnTypes: [] as string[],
    rows,
    rowsAffected,
    lastInsertRowid: undefined,
    toJSON() {
      return { columns: this.columns, rows: this.rows, rowsAffected: this.rowsAffected };
    },
  };
}

function emptyResult(): ResultSet {
  return makeResult([], [], 0);
}

function toResult(result: QueryResult): ResultSet {
  return makeResult(
    result.fields.map((field) => field.name),
    result.rows as ResultSet["rows"],
    result.rowCount ?? 0
  );
}

function poolConfig(connectionString: string): { connectionString: string; ssl?: { rejectUnauthorized: false } } {
  const parsed = new URL(connectionString);
  const sslMode = parsed.searchParams.get("sslmode");
  parsed.searchParams.delete("sslmode");
  const railwayHost = /(?:^|\.)(?:rlwy\.net|railway\.app)$/i.test(parsed.hostname);
  const needsSsl = railwayHost || (sslMode != null && sslMode.toLowerCase() !== "disable");
  return needsSsl
    ? { connectionString: parsed.toString(), ssl: { rejectUnauthorized: false } }
    : { connectionString: parsed.toString() };
}

function createPostgresClient(connectionString: string): Client {
  const pool = new Pool({
    ...poolConfig(connectionString),
    max: 10,
    connectionTimeoutMillis: 15_000,
  });
  const run = async (client: Pool | PoolClient, statement: InStatement): Promise<ResultSet> => {
    const sql = typeof statement === "string" ? statement : statement.sql;
    const args = typeof statement === "string" ? [] : normalizeArgs(statement.args);
    if (/^\s*PRAGMA\b/i.test(sql)) return emptyResult();
    try {
      const result = await client.query(translateSqlPlaceholders(sql), args);
      return toResult(result);
    } catch (error) {
      throw redactDatabaseError(error);
    }
  };
  const client = {
    dialect: "postgres",
    async execute(statement: InStatement): Promise<ResultSet> {
      return run(pool, statement);
    },
    async batch(statements: InStatement[], _mode?: "write" | "read" | "deferred"): Promise<ResultSet[]> {
      const held = await pool.connect();
      try {
        await held.query("BEGIN");
        const results: ResultSet[] = [];
        for (const statement of statements) results.push(await run(held, statement));
        await held.query("COMMIT");
        return results;
      } catch (error) {
        try {
          await held.query("ROLLBACK");
        } catch {
          // The original query error is the one to surface.
        }
        throw redactDatabaseError(error);
      } finally {
        held.release();
      }
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
  return client as unknown as Client;
}

export function openDatabase(url?: string): Client {
  if (singleton) return singleton;
  singleton = createPostgresClient(databaseUrl(url));
  return singleton;
}

/** Test helper. Production code keeps one client for the process. */
export function setDatabaseForTests(client: Client | null): void {
  singleton = client;
}

export async function migrate(db: Client, migrationsDir?: string): Promise<string[]> {
  if (isPostgres(db)) return [];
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
    sql: leaseConflictSql(isPostgres(db) ? "postgres" : "sqlite"),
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
