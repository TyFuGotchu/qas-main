import { createClient } from "@libsql/client";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metaSet } from "../../../packages/core/src/db";
import { runTick } from "./tick";

describe("worker tick", () => {
  it("stops when the budget is already spent and the next tick can take the lease", async () => {
    const dir = mkdtempSync(join(tmpdir(), "valid8-tick-"));
    const db = createClient({ url: `file:${join(dir, "validation.db").replace(/\\/g, "/")}` });
    const past = Date.now() - 10_000;
    const first = await runTick({ db, budgetSeconds: 0, now: () => past });
    expect(first.skipped).toBe(false);
    expect(first.indexed).toBe(0);
    await metaSet(db, "index_cursor", "42");
    const second = await runTick({ db, budgetSeconds: 0, now: () => past });
    expect(second.skipped).toBe(false);
  });
});
