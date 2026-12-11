import { DISCLAIMER } from "../../../packages/core/src/scoring";

export interface AgentStatus {
  found: boolean;
  agentId: number | null;
  name: string | null;
  score: number | null;
  status: string | null;
  lastChecked: number | null;
  uptime7d: number | null;
  latencyMs: number | null;
  founding: boolean;
}

export interface McpLookup {
  byId: (id: number) => Promise<AgentStatus | null>;
  search: (query: { q?: string; protocol?: string; minScore?: number; limit: number }) => Promise<AgentStatus[]>;
  board: (limit: number) => Promise<AgentStatus[]>;
}

const TOOLS = [
  { name: "get_agent_status", description: "Latest Valid8 technical status for one agent." },
  { name: "check_before_paying", description: "Recommend proceed, caution, avoid, or unknown before paying an agent." },
  { name: "search_agents", description: "Search scored agents." },
  { name: "leaderboard", description: "Top scored agents." },
  { name: "request_validation", description: "Queue a fresh check. Requires an API key on the HTTP route." },
];

function text(value: unknown) {
  return { content: [{ type: "text", text: JSON.stringify({ ...asRecord(value), disclaimer: DISCLAIMER }) }] };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : { value };
}

export async function handleMcp(body: unknown, lookup: McpLookup): Promise<unknown> {
  const message = body as { id?: unknown; method?: string; params?: { name?: string; arguments?: Record<string, unknown> } };
  const id = message.id ?? null;
  if (message.method === "initialize") {
    return { jsonrpc: "2.0", id, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "Valid8", version: "1.0.0" } } };
  }
  if (message.method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  }
  if (message.method === "tools/call") {
    const name = message.params?.name;
    const args = message.params?.arguments ?? {};
    const result = await callTool(name, args, lookup);
    return { jsonrpc: "2.0", id, result: text(result) };
  }
  if (message.method === "notifications/initialized") return { jsonrpc: "2.0", id, result: {} };
  return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } };
}

async function callTool(name: string | undefined, args: Record<string, unknown>, lookup: McpLookup): Promise<unknown> {
  if (name === "get_agent_status") {
    const id = Number(args.agentId);
    const agent = Number.isInteger(id) ? await lookup.byId(id) : null;
    return agent ?? { found: false, agentId: Number.isInteger(id) ? id : null };
  }
  if (name === "check_before_paying") {
    const id = Number(args.agentId);
    const min = Number(args.minScore ?? 70);
    const agent = Number.isInteger(id) ? await lookup.byId(id) : null;
    if (!agent || agent.lastChecked == null || Math.floor(Date.now() / 1000) - agent.lastChecked > 86400) {
      return { recommend: "unknown", reasons: ["No validation in the last 24 hours. Call request_validation."], score: agent?.score ?? null, lastChecked: agent?.lastChecked ?? null };
    }
    const score = agent.score ?? 0;
    if (score >= min && agent.status === "Healthy") return { recommend: "proceed", reasons: ["Score is at or above the minimum and the status is Healthy."], score, lastChecked: agent.lastChecked };
    if (score >= 50) return { recommend: "caution", reasons: ["Score is below the requested minimum or the status is not Healthy."], score, lastChecked: agent.lastChecked };
    return { recommend: "avoid", reasons: ["Score is under 50."], score, lastChecked: agent.lastChecked };
  }
  if (name === "search_agents") {
    const limit = Math.min(25, Math.max(1, Number(args.limit ?? 10)));
    return { agents: await lookup.search({ q: args.query ? String(args.query) : undefined, protocol: args.protocol ? String(args.protocol) : undefined, minScore: args.minScore == null ? undefined : Number(args.minScore), limit }) };
  }
  if (name === "leaderboard") {
    const limit = Math.min(50, Math.max(1, Number(args.limit ?? 10)));
    return { agents: await lookup.board(limit) };
  }
  if (name === "request_validation") {
    return { queued: false, reason: "Call POST /api/v1/validations with an API key or the site session." };
  }
  return { error: "unknown_tool" };
}
