import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    name: "Valid8",
    protocol: "2025-06-18",
    endpoint: "/mcp",
    tools: ["get_agent_status", "check_before_paying", "search_agents", "leaderboard", "request_validation"],
  });
}
