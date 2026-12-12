import type { Client } from "@libsql/client";
import { acquireLease, migrate, openDatabase, releaseLease } from "../../../packages/core/src/db";
import { logEvent } from "../../../packages/core/src/log";
import { backfillOwners, indexSlice } from "./indexer";
import { probeQueued, probeTopRanked } from "./probe-queue";

export interface TickResult {
  skipped: boolean;
  indexed: number;
  probed: number;
  elapsedMs: number;
}

export async function runTick(options?: {
  db?: Client;
  budgetSeconds?: number;
  now?: () => number;
}): Promise<TickResult> {
  const started = Date.now();
  const db = options?.db ?? openDatabase();
  await migrate(db);
  const budget = options?.budgetSeconds ?? Number(process.env.WORKER_TICK_SECONDS ?? 270);
  const clock = options?.now ?? Date.now;
  const owner = `tick-${process.pid}-${started}`;
  const leased = await acquireLease(db, owner, Math.max(30, Math.ceil(budget) + 15));
  if (!leased) {
    logEvent("tick_skipped", { reason: "lease_held" });
    return { skipped: true, indexed: 0, probed: 0, elapsedMs: Date.now() - started };
  }
  const deadline = clock() + budget * 1000;
  let indexed = 0;
  let probed = 0;
  try {
    const key = process.env.WRITER_PRIVATE_KEY;
    if (key) {
      const { privateKeyToAccount } = await import("viem/accounts");
      const account = privateKeyToAccount(key as `0x${string}`);
      logEvent("writer_ready", { address: account.address });
    } else {
      logEvent("writer_skipped", { reason: "WRITER_PRIVATE_KEY unset" });
    }
    if (!process.env.COMPANION_ADDRESS) {
      logEvent("chain_writer_skipped", { reason: "COMPANION_ADDRESS unset" });
    }
    probed = await probeTopRanked(db, deadline, clock);
    let owners = 0;
    try {
      owners = await backfillOwners(db, deadline, clock);
    } catch (error) {
      logEvent("owners_backfill_failed", { message: error instanceof Error ? error.message : "error" });
    }
    logEvent("owners_backfill", { updated: owners });
    try {
      indexed = await indexSlice(db, deadline, clock);
    } catch (error) {
      logEvent("index_failed", { message: error instanceof Error ? error.message : "error" });
    }
    probed += await probeTopRanked(db, clock() + 60_000, clock, 8, Math.floor(started / 1000));
    probed += await probeQueued(db, deadline, clock);
  } finally {
    await releaseLease(db, owner);
  }
  return { skipped: false, indexed, probed, elapsedMs: Date.now() - started };
}
