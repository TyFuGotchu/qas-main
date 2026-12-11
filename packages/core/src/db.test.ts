import { createClient } from "@libsql/client";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { acquireLease, checkpoint, metaGet, migrate, releaseLease, translateSqlPlaceholders } from "./db";

function tempDb() {
  const dir = mkdtempSync(join(tmpdir(), "valid8-"));
  return createClient({ url: `file:${join(dir, "validation.db")}` });
}

describe("tick checkpoint and lease", () => {
  it("applies the migration once and resumes a cursor", async () => {
    const db = tempDb();
    expect(await migrate(db)).toEqual(["001_init"]);
    expect(await migrate(db)).toEqual([]);
    await checkpoint(db, "index_cursor", "12000");
    expect(await metaGet(db, "index_cursor")).toBe("12000");
  });

  it("lets one owner hold the lease and the next tick resume after release", async () => {
    const db = tempDb();
    await migrate(db);
    const now = 1_000_000;
    expect(await acquireLease(db, "tick-a", 30, now)).toBe(true);
    expect(await acquireLease(db, "tick-b", 30, now + 1)).toBe(false);
    await checkpoint(db, "index_cursor", "50");
    await releaseLease(db, "tick-b");
    expect(await acquireLease(db, "tick-b", 30, now + 2)).toBe(false);
    await releaseLease(db, "tick-a");
    expect(await acquireLease(db, "tick-b", 30, now + 3)).toBe(true);
    expect(await metaGet(db, "index_cursor")).toBe("50");
  });

  it("takes over an expired lease", async () => {
    const db = tempDb();
    await migrate(db);
    expect(await acquireLease(db, "tick-a", 10, 100)).toBe(true);
    expect(await acquireLease(db, "tick-b", 10, 111)).toBe(true);
  });

  it("translates placeholders outside quotes and skips Postgres schema migrate", async () => {
    expect(translateSqlPlaceholders("SELECT * FROM agents WHERE agent_id = ? AND name = ?")).toBe(
      "SELECT * FROM agents WHERE agent_id = $1 AND name = $2"
    );
    expect(translateSqlPlaceholders("SELECT * FROM agents WHERE name = 'what?' AND agent_id = ?")).toBe(
      "SELECT * FROM agents WHERE name = 'what?' AND agent_id = $1"
    );
    const postgres = {
      dialect: "postgres",
      execute() {
        throw new Error("postgres migrate must not run sqlite SQL");
      },
    };
    expect(await migrate(postgres as never)).toEqual([]);
  });
});
