import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 MCP Server | Agent Scores",
  description: "Call Valid8 over MCP to read an ERC-8004 agent health score on Base before you pay.",
  path: "/valid8/mcp",
});

const CONFIG = `{
  "mcpServers": {
    "valid8": {
      "url": "https://quicksilveralgo.com/mcp"
    }
  }
}`;

export default function McpDocsPage() {
  return (
    <article className="max-w-3xl space-y-3 text-[14px]">
      <h1 className="text-[28px] font-bold text-white">Valid8 MCP</h1>
      <p>POST <span className="font-mono text-[13px]">/mcp</span> speaks JSON-RPC 2.0, protocol 2025-06-18. Discovery is at <span className="font-mono text-[13px]">/.well-known/mcp.json</span>.</p>
      <p>Tools: get_agent_status, check_before_paying, search_agents, leaderboard, request_validation. Each result includes the technical-check disclaimer. check_before_paying returns unknown when the record is missing or older than 24 hours.</p>
      <pre className="overflow-x-auto rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[12px]">{CONFIG}</pre>
      <p className="text-[13px] text-[#7d8590]">If a tool answers unknown, the directory page shows the latest stored score.</p>
    </article>
  );
}
