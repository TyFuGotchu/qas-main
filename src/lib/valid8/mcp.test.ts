import { describe, expect, it } from "vitest";
import { handleMcp, type AgentStatus } from "./mcp";

const sample: AgentStatus = {
  found: true,
  agentId: 7,
  name: "Example",
  score: 88,
  status: "Healthy",
  lastChecked: Math.floor(Date.now() / 1000),
  uptime7d: 100,
  latencyMs: 120,
  founding: false,
};

const lookup = {
  byId: async (id: number) => (id === 7 ? sample : null),
  search: async () => [sample],
  board: async () => [sample],
};

describe("mcp tools", () => {
  it("answers check_before_paying for a fresh healthy agent", async () => {
    const response = (await handleMcp(
      { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "check_before_paying", arguments: { agentId: 7, minScore: 70 } } },
      lookup
    )) as { result: { content: Array<{ text: string }> } };
    const body = JSON.parse(response.result.content[0].text) as { recommend: string; disclaimer: string };
    expect(body.recommend).toBe("proceed");
    expect(body.disclaimer).toContain("Not an audit");
  });

  it("returns unknown when the agent was never checked", async () => {
    const response = (await handleMcp(
      { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "check_before_paying", arguments: { agentId: 9 } } },
      lookup
    )) as { result: { content: Array<{ text: string }> } };
    const body = JSON.parse(response.result.content[0].text) as { recommend: string };
    expect(body.recommend).toBe("unknown");
  });
});
