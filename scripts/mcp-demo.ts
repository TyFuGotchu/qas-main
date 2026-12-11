const base = process.env.SITE_URL ?? "http://127.0.0.1:3000";

async function call(method: string, params?: unknown) {
  const response = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const body = await response.json();
  console.log(method, JSON.stringify(body).slice(0, 500));
}

async function main() {
  await call("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "valid8-demo", version: "1.0.0" } });
  await call("tools/list");
  await call("tools/call", { name: "check_before_paying", arguments: { agentId: 1, minScore: 70 } });
  await call("tools/call", { name: "get_agent_status", arguments: { agentId: 1 } });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "demo failed");
  process.exitCode = 1;
});
