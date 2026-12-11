import { NextResponse } from "next/server";
import { handleMcp, type AgentStatus } from "@/lib/valid8/mcp";
import { getAgent, leaderboard, listAgents } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

function statusOf(agent: Awaited<ReturnType<typeof getAgent>>): AgentStatus | null {
  if (!agent) return null;
  return {
    found: true,
    agentId: agent.agent_id,
    name: agent.name || null,
    score: agent.score,
    status: agent.status_label,
    lastChecked: agent.last_probed_at,
    uptime7d: agent.uptime_7d,
    latencyMs: agent.latency_ms,
    founding: agent.founding === 1,
  };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await handleMcp(body, {
    byId: async (id) => statusOf(await getAgent(id)),
    search: async (query) => {
      const listed = await listAgents({ q: query.q, protocol: query.protocol, minScore: query.minScore, page: 1 });
      return listed.rows.slice(0, query.limit).map((row) => statusOf(row)!);
    },
    board: async (limit) => (await leaderboard("all")).slice(0, limit).map((row) => statusOf(row)!),
  });
  return NextResponse.json(result, {
    headers: { "access-control-allow-origin": "*" },
  });
}

export function GET() {
  return NextResponse.json({
    name: "Valid8",
    protocol: "2025-06-18",
    endpoint: "/mcp",
  });
}
