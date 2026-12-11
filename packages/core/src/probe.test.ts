import { describe, expect, it } from "vitest";
import { hostOf, isJunkHost, probeAgent, type FetchResult, type ProbeFetcher } from "./probe";
import { REGISTRATION_TYPE } from "./scoring";

function ok(body: unknown, extra: Partial<FetchResult> = {}): FetchResult {
  return {
    status: 200,
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": "application/json" },
    latencyMs: 120,
    tlsOk: true,
    ...extra,
  };
}

describe("probe", () => {
  it("scores an MCP registration from a mocked fetcher", async () => {
    const registration = {
      type: REGISTRATION_TYPE,
      name: "Router",
      description: "Routes paid tasks",
      services: [{ name: "MCP", endpoint: "https://agents.example/mcp" }],
    };
    const fetcher: ProbeFetcher = async (url, init) => {
      if (url.endsWith("valid8-optout.txt")) return ok("", { status: 404, body: "" });
      if (url.endsWith("/agent.json")) return ok(registration);
      if (init?.method === "POST" && String(init.body).includes("initialize")) {
        return ok({ jsonrpc: "2.0", id: 1, result: { serverInfo: { name: "router", version: "1" } } });
      }
      if (init?.method === "POST" && String(init.body).includes("tools/list")) {
        return ok({ jsonrpc: "2.0", id: 2, result: { tools: [{ name: "ping" }] } });
      }
      if (url.includes("agent-registration.json")) {
        return ok({
          registrations: [
            {
              agentRegistry: "eip155:8453:0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
              agentId: 42,
            },
          ],
        });
      }
      return ok("hello", { latencyMs: 90 });
    };
    const result = await probeAgent({
      agentId: 42,
      agentURI: "https://agents.example/agent.json",
      probedAt: 1_700_000_100,
      historyLiveness: [true, true, true],
      fetcher,
    });
    expect(result.junk).toBe(false);
    expect(result.score.breakdown.protocol).toBe(25);
    expect(result.score.breakdown.domain).toBe(10);
    expect(result.score.status).toBe("Healthy");
    expect(result.responseHash.startsWith("0x")).toBe(true);
    expect(result.image).toBe("");
  });

  it("marks localhost and an opt-out host as junk", async () => {
    expect(isJunkHost("localhost")).toBe(true);
    expect(isJunkHost(hostOf("http://127.0.0.1:3000/a"))).toBe(true);
    expect(isJunkHost(hostOf("https://agents.example/a"))).toBe(false);
    const fetcher: ProbeFetcher = async (url) => {
      if (url.endsWith("valid8-optout.txt")) return ok("Disallow\n");
      return ok("nope", { status: 500, tlsOk: true });
    };
    const opted = await probeAgent({
      agentId: 1,
      agentURI: "https://quiet.example/agent.json",
      probedAt: 10,
      fetcher,
    });
    expect(opted.optOut).toBe(true);
    expect(opted.score.score).toBe(0);
  });
});
