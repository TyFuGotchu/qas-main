import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "MCP | Valid8",
  description: "How another agent calls Valid8 over MCP to check a score before it pays.",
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
      <h1 className="text-[20px] font-semibold">MCP</h1>
      <p>POST <span className="font-mono text-[13px]">/mcp</span> speaks JSON-RPC 2.0, protocol 2025-06-18. Discovery is at <span className="font-mono text-[13px]">/.well-known/mcp.json</span>.</p>
      <p>Tools: get_agent_status, check_before_paying, search_agents, leaderboard, request_validation. Each result includes the technical-check disclaimer. check_before_paying returns unknown when the record is missing or older than 24 hours.</p>
      <pre className="overflow-x-auto rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[12px]">{CONFIG}</pre>
      <p className="text-[13px] text-[#7d8590]">The MCP route is part of the stretch pass. If a tool answers unknown, the directory page is still the source of the latest stored score.</p>
    </article>
  );
}
