import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { verifyMessage } from "viem";
import { burnPriceWei, DISCLAIMER, probeAgent, publicPayload, RUBRIC_ID, verifyBurnTransfer } from "@valid8/core";
import { liveFetcher, persistProbe } from "../../../../../apps/worker/src/probe-queue";
import { companionAddress, tokenAddress, tokenLaunched, tokenPhase } from "@/config/site";
import { nextTier, tierForBalance, tokensToWei } from "@/config/tiers";
import { cachedTokenBalance, isAddress, readBurnReceipt, writerEthBalance } from "@/lib/valid8/gating";
import { publicOrigin } from "@/lib/http/public-origin";
import { database, leaderboard, listAgents, resolveAgent, scoreHistory, stats, type AgentRow } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200, extra?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: {
      "access-control-allow-origin": status === 200 ? "*" : "null",
      "cache-control": "no-store",
      ...extra,
    },
  });
}

function fail(code: string, message: string, status: number) {
  return json({ error: { code, message } }, status);
}

function ipOf(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "local";
}

async function allow(key: string, perMinute: number): Promise<boolean> {
  const db = await database();
  // Postgres INTEGER is 32-bit. Unix seconds match the other Valid8 clocks.
  const now = Math.floor(Date.now() / 1000);
  const row = await db.execute({
    sql: "SELECT tokens, updated_at FROM rate_buckets WHERE bucket_key = ?",
    args: [key],
  });
  const prev = row.rows[0];
  let tokens = perMinute;
  if (prev) {
    const elapsed = (now - Number(prev.updated_at)) / 60;
    tokens = Math.min(perMinute, Number(prev.tokens) + elapsed * perMinute);
  }
  if (tokens < 1) return false;
  await db.execute({
    sql: `INSERT INTO rate_buckets (bucket_key, tokens, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(bucket_key) DO UPDATE SET tokens = excluded.tokens, updated_at = excluded.updated_at`,
    args: [key, tokens - 1, now],
  });
  return true;
}

function scorePayload(agent: AgentRow) {
  return {
    agentId: agent.agent_id,
    name: agent.name,
    score: agent.score,
    status: agent.status_label,
    lastChecked: agent.last_probed_at,
    rubric: RUBRIC_ID,
    disclaimer: DISCLAIMER,
  };
}

function burnSink(): `0x${string}` | null {
  const sink = (process.env.BURN_SINK_ADDRESS || tokenAddress()).trim();
  return isAddress(sink) ? sink : null;
}

function burnTokens(): number {
  const value = Number(process.env.BURN_PER_VALIDATION || 100);
  return Number.isFinite(value) && value > 0 ? value : 100;
}

function keyHash(raw: string): string {
  return createHash("sha256").update(`${process.env.API_KEY_PEPPER ?? ""}:${raw}`).digest("hex");
}

async function sessionWallet(request: Request): Promise<string | null> {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)valid8_session=([^;]+)/);
  if (!match) return null;
  const tokenHash = createHash("sha256").update(decodeURIComponent(match[1])).digest("hex");
  const db = await database();
  const row = await db.execute({
    sql: "SELECT wallet, expires FROM sessions WHERE token_hash = ?",
    args: [tokenHash],
  });
  const found = row.rows[0];
  if (!found) return null;
  if (Number(found.expires) < Math.floor(Date.now() / 1000)) return null;
  return String(found.wallet);
}

async function walletFromAuth(request: Request): Promise<string | null> {
  const session = await sessionWallet(request);
  if (session) return session;
  const header = request.headers.get("authorization") ?? "";
  const raw = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!raw) return null;
  const db = await database();
  const row = await db.execute({ sql: "SELECT wallet FROM api_keys WHERE key_hash = ?", args: [keyHash(raw)] });
  const wallet = row.rows[0]?.wallet ? String(row.rows[0].wallet) : null;
  if (!wallet) return null;
  await db.execute({
    sql: "UPDATE api_keys SET last_used = ? WHERE key_hash = ?",
    args: [Math.floor(Date.now() / 1000), keyHash(raw)],
  });
  return wallet;
}

async function profile(wallet: string) {
  const phase = tokenPhase();
  const launched = phase === "live";
  const address = tokenAddress();
  const balance = launched && isAddress(address) ? await cachedTokenBalance(address, wallet) : null;
  const tier = balance == null ? null : tierForBalance(balance);
  const upcoming = tier ? nextTier(tier) : null;
  const db = await database();
  const credits = await db.execute({ sql: "SELECT balance FROM credits WHERE wallet = ?", args: [wallet] });
  const day = new Date().toISOString().slice(0, 10);
  const usedRow = await db.execute({ sql: "SELECT used FROM daily_free WHERE wallet = ? AND day = ?", args: [wallet, day] });
  const used = Number(usedRow.rows[0]?.used ?? 0);
  const freeLeft = tier ? Math.max(0, tier.freeValidationsPerDay - used) : null;
  const until = tier && upcoming && balance != null ? tokensToWei(upcoming.minTokens) - balance : null;
  return {
    wallet,
    tier: phase === "unset" ? "pre-token" : phase === "minted" ? "minted" : tier ? tier.name : "unreadable",
    balance: balance == null ? null : balance.toString(),
    credits: Number(credits.rows[0]?.balance ?? 0),
    freeLeftToday: freeLeft,
    nextTier: upcoming?.name ?? null,
    weiUntilNext: until != null && until > 0n ? until.toString() : null,
    note: phase === "unset"
      ? "Token not launched yet. Reads and badges are free."
      : phase === "minted"
        ? "$VLD8 is minted on Base. Public launch coming soon. Reads and badges stay free."
        : "Tier follows the current token balance. Off-chain credits are not transferable and are not redeemable for cash.",
  };
}

async function takeValidationSlot(wallet: string): Promise<boolean> {
  const address = tokenAddress();
  const balance = isAddress(address) ? await cachedTokenBalance(address, wallet) : null;
  const tier = tierForBalance(balance ?? 0n);
  const db = await database();
  const day = new Date().toISOString().slice(0, 10);
  const now = Math.floor(Date.now() / 1000);
  if (tier.freeValidationsPerDay > 0) {
    const row = await db.execute({ sql: "SELECT used FROM daily_free WHERE wallet = ? AND day = ?", args: [wallet, day] });
    const used = Number(row.rows[0]?.used ?? 0);
    if (used < tier.freeValidationsPerDay) {
      await db.execute({
        sql: `INSERT INTO daily_free (wallet, day, used) VALUES (?, ?, 1)
          ON CONFLICT(wallet, day) DO UPDATE SET used = used + 1`,
        args: [wallet, day],
      });
      return true;
    }
  }
  const spent = await db.execute({
    sql: "UPDATE credits SET balance = balance - 1, updated_at = ? WHERE wallet = ? AND balance >= 1",
    args: [now, wallet],
  });
  return spent.rowsAffected > 0;
}

export async function GET(request: Request, { params }: { params: { path: string[] } }) {
  const path = params.path.join("/");
  if (!(await allow(`ip:${ipOf(request)}`, 30))) return fail("rate_limited", "Too many requests", 429);
  const url = new URL(request.url);
  if (path === "health") {
    return json({
      ok: true,
      writer: process.env.VALIDATOR_ADDRESS || null,
      writerEthBalance: await writerEthBalance(process.env.VALIDATOR_ADDRESS),
      onChain: companionAddress() ? "live" : "coming soon",
      token: tokenPhase() === "live" ? "live" : tokenPhase() === "minted" ? "minted" : "pre-token",
    });
  }
  if (path === "waitlist") {
    const db = await database();
    const count = await db.execute("SELECT COUNT(*) AS c FROM waitlist");
    const n = Number(count.rows[0]?.c ?? 0);
    return json({ count: n >= 50 ? n : null });
  }
  if (path === "stats") return json(await stats());
  if (path === "leaderboard") {
    return json(publicPayload({ agents: await leaderboard(url.searchParams.get("tab") || "all"), rubric: RUBRIC_ID, disclaimer: DISCLAIMER }));
  }
  if (path === "agents") {
    const min = Number(url.searchParams.get("minScore"));
    const result = await listAgents({
      q: url.searchParams.get("q") || undefined,
      protocol: url.searchParams.get("protocol") || undefined,
      status: url.searchParams.get("status") || undefined,
      minScore: url.searchParams.get("minScore") && Number.isFinite(min) ? min : undefined,
      founding: url.searchParams.get("founding") === "1",
      x402: url.searchParams.get("x402") === "1",
      includeBulk: url.searchParams.get("include") === "1",
      sort: url.searchParams.get("sort") || "score",
      page: Number(url.searchParams.get("page") || 1),
    });
    return json(publicPayload({ ...result, rows: result.rows.map(scorePayload), rubric: RUBRIC_ID, disclaimer: DISCLAIMER }));
  }
  if (path === "me") {
    const wallet = await walletFromAuth(request);
    if (!wallet) return fail("unauthorized", "Sign in required", 401);
    return json(await profile(wallet));
  }
  const agentMatch = path.match(/^agents\/(\d+)$/);
  if (agentMatch) {
    const gate = await resolveAgent(Number(agentMatch[1]));
    if (gate.kind === "redirect") {
      return NextResponse.redirect(new URL(`/api/v1/agents/${gate.id}`, publicOrigin(request)), 301);
    }
    if (gate.kind !== "ok") return fail("not_found", "Agent is not indexed", 404);
    return json(publicPayload({ ...scorePayload(gate.agent), disclaimer: DISCLAIMER }));
  }
  const historyMatch = path.match(/^agents\/(\d+)\/history$/);
  if (historyMatch) {
    const gate = await resolveAgent(Number(historyMatch[1]));
    if (gate.kind === "redirect") {
      return NextResponse.redirect(new URL(`/api/v1/agents/${gate.id}/history`, publicOrigin(request)), 301);
    }
    if (gate.kind !== "ok") return fail("not_found", "Agent is not indexed", 404);
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days") || 30)));
    return json({ agentId: gate.agent.agent_id, days, points: await scoreHistory(gate.agent.agent_id, days), rubric: RUBRIC_ID, disclaimer: DISCLAIMER });
  }
  return fail("not_found", "Unknown API path", 404);
}

export async function POST(request: Request, { params }: { params: { path: string[] } }) {
  const path = params.path.join("/");
  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("host");
    try {
      if (new URL(origin).host !== host) return fail("csrf", "Origin does not match", 403);
    } catch {
      return fail("csrf", "Bad origin", 403);
    }
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  if (path === "session/nonce") {
    const address = String(body.address ?? "");
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) return fail("bad_address", "Wallet address required", 400);
    const nonce = randomBytes(16).toString("hex");
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const message = `Sign in to Valid8. Nonce: ${nonce}, Domain: ${request.headers.get("host") ?? "quicksilveralgo.com"}, Expires: ${expires}`;
    const db = await database();
    await db.execute({
      sql: "INSERT INTO signin_nonces (nonce, expires, used) VALUES (?, ?, 0)",
      args: [nonce, Math.floor(Date.now() / 1000) + 600],
    });
    await db.execute({
      sql: "INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      args: [`signin:${nonce}`, address.toLowerCase()],
    });
    return json({ nonce, message });
  }
  if (path === "session/verify") {
    const address = String(body.address ?? "");
    const signature = String(body.signature ?? "") as `0x${string}`;
    const message = String(body.message ?? "");
    const nonce = message.match(/Nonce: ([a-f0-9]+)/)?.[1] ?? "";
    const db = await database();
    const stored = await db.execute({ sql: "SELECT value FROM meta WHERE key = ?", args: [`signin:${nonce}`] });
    const nonceRow = await db.execute({ sql: "SELECT used, expires FROM signin_nonces WHERE nonce = ?", args: [nonce] });
    if (!nonce || String(stored.rows[0]?.value ?? "") !== address.toLowerCase()) return fail("bad_nonce", "Nonce does not match", 400);
    if (Number(nonceRow.rows[0]?.used ?? 1) === 1) return fail("bad_nonce", "Nonce already used", 400);
    const ok = await verifyMessage({ address: address as `0x${string}`, message, signature });
    if (!ok) return fail("bad_signature", "Signature was not valid", 401);
    await db.execute({ sql: "UPDATE signin_nonces SET used = 1 WHERE nonce = ?", args: [nonce] });
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expires = Math.floor(Date.now() / 1000) + 7 * 24 * 3600;
    await db.execute({
      sql: "INSERT INTO sessions (token_hash, nonce, wallet, expires) VALUES (?, ?, ?, ?)",
      args: [tokenHash, nonce, address.toLowerCase(), expires],
    });
    const response = json({ ok: true, wallet: address.toLowerCase() });
    response.cookies.set("valid8_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 3600,
    });
    return response;
  }
  if (path === "keys") {
    const wallet = await sessionWallet(request);
    if (!wallet) return fail("unauthorized", "Sign in required", 401);
    const raw = `vld8_${randomBytes(24).toString("hex")}`;
    const db = await database();
    const now = Math.floor(Date.now() / 1000);
    await db.execute({
      sql: "INSERT INTO api_keys (wallet, key_hash, created_at, tier_cached) VALUES (?, ?, ?, ?)",
      args: [wallet, keyHash(raw), now, null],
    });
    return json({ key: raw, note: "Shown once. Store it now. The server keeps only a hash." });
  }
  if (path === "burns/confirm") {
    const wallet = await sessionWallet(request);
    if (!wallet) return fail("unauthorized", "Sign in required", 401);
    const address = tokenAddress();
    if (!tokenLaunched() || !isAddress(address)) return fail("pre_token", "Token not launched yet", 409);
    const sink = burnSink();
    if (!sink) return fail("sink_unset", "Burn sink is not configured", 500);
    const txHash = String(body.txHash ?? "");
    if (!/^0x[0-9a-fA-F]{64}$/.test(txHash)) return fail("bad_tx", "txHash required", 400);
    const agentId = body.agentId == null || body.agentId === "" ? null : Number(body.agentId);
    const receipt = await readBurnReceipt(txHash as `0x${string}`);
    if (!receipt) return fail("no_receipt", "Receipt was not found", 422);
    const price = burnPriceWei(burnTokens());
    const db = await database();
    const used = await db.execute({ sql: "SELECT tx_hash FROM burns WHERE tx_hash = ?", args: [txHash.toLowerCase()] });
    const check = verifyBurnTransfer(
      {
        logs: receipt.logs,
        tokenAddress: address as `0x${string}`,
        from: wallet as `0x${string}`,
        sink,
        requiredWei: price,
        confirmations: receipt.confirmations,
        txHash: txHash as `0x${string}`,
        alreadyUsed: used.rows.length > 0,
      },
      price
    );
    if (!check.ok || check.amount == null || check.credits == null) {
      return fail(check.reason || "burn_rejected", "Transfer was not credited", 422);
    }
    const now = Math.floor(Date.now() / 1000);
    try {
      await db.batch(
        [
          {
            sql: "INSERT INTO burns (tx_hash, wallet, amount, agent_id, credited, block, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            args: [txHash.toLowerCase(), wallet, check.amount.toString(), agentId, check.credits, receipt.blockNumber, now],
          },
          {
            sql: `INSERT INTO credits (wallet, balance, updated_at) VALUES (?, ?, ?)
              ON CONFLICT(wallet) DO UPDATE SET balance = balance + excluded.balance, updated_at = excluded.updated_at`,
            args: [wallet, check.credits, now],
          },
        ],
        "write"
      );
    } catch {
      return fail("tx_already_used", "This transaction was already credited", 409);
    }
    return json({ ok: true, credits: check.credits, agentId, rubric: RUBRIC_ID, disclaimer: DISCLAIMER });
  }
  if (path === "validations") {
    const agentId = Number(body.agentId);
    if (!Number.isInteger(agentId) || agentId < 0) return fail("bad_agent", "agentId required", 400);
    if (!(await allow(`val:${ipOf(request)}`, 10))) return fail("rate_limited", "Too many validations", 429);
    const gate = await resolveAgent(agentId);
    if (gate.kind !== "ok") return fail("not_found", "Agent is not indexed", 404);
    const agent = gate.agent;
    if (agent.opt_out) return fail("opt_out", "This host opted out of probing", 403);
    const now = Math.floor(Date.now() / 1000);
    if (agent.last_probed_at && now - agent.last_probed_at < 600) {
      return json({ fresh: false, ...scorePayload(agent) });
    }
    if (tokenLaunched()) {
      const wallet = await walletFromAuth(request);
      if (!wallet) return fail("payment_required", "Sign in. Free daily checks or a burn credit is required.", 402);
      const paid = await takeValidationSlot(wallet);
      if (!paid) return fail("payment_required", "No free check left today and no burn credit. Burn VLD8 to continue.", 402);
    }
    if (!agent.agent_uri) return fail("no_uri", "Agent has no registration URI", 422);
    try {
      const probed = await Promise.race([
        probeAgent({ agentId, agentURI: agent.agent_uri, probedAt: now, fetcher: liveFetcher() }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20_000)),
      ]);
      await persistProbe(await database(), agentId, probed);
      return json({ fresh: true, score: probed.score.score, status: probed.score.status, rubric: RUBRIC_ID, disclaimer: DISCLAIMER });
    } catch {
      const db = await database();
      await db.execute({
        sql: `INSERT INTO jobs (kind, agent_id, priority, status, run_after, attempts, created_at, updated_at)
          VALUES ('ondemand', ?, 100, 'queued', ?, 0, ?, ?)`,
        args: [agentId, now, now, now],
      });
      return json({ fresh: false, queued: true, rubric: RUBRIC_ID, disclaimer: DISCLAIMER });
    }
  }
  if (path === "waitlist") {
    if (!(await allow(`waitlist:${ipOf(request)}`, 5))) return fail("rate_limited", "Too many requests", 429);
    const wallet = await sessionWallet(request);
    if (!wallet) return fail("unauthorized", "Sign in required", 401);
    const db = await database();
    await db.execute({
      sql: "INSERT INTO waitlist (wallet, created_at) VALUES (?, ?) ON CONFLICT(wallet) DO NOTHING",
      args: [wallet, Math.floor(Date.now() / 1000)],
    });
    const count = await db.execute("SELECT COUNT(*) AS c FROM waitlist");
    const n = Number(count.rows[0]?.c ?? 0);
    return json({ ok: true, count: n >= 50 ? n : null });
  }
  return fail("not_found", "Unknown API path", 404);
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type, authorization, x-valid8-csrf",
    },
  });
}

