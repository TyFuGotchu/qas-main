import { IPFS_GATEWAYS, USER_AGENT } from "./constants";
import { responseHashOf, type EvidenceObject } from "./evidence";
import {
  median,
  parseRegistration,
  scoreAgent,
  type Breakdown,
  type Liveness,
  type ProtocolKind,
  type ScoreResult,
} from "./scoring";
import { isBlockedIp } from "./ssrf";
import { isIP } from "node:net";

export interface FetchResult {
  status: number;
  body: string;
  headers: Record<string, string>;
  latencyMs: number;
  tlsOk: boolean;
  error?: string;
  finalUrl?: string;
}

export type ProbeFetcher = (
  url: string,
  init?: { method?: "GET" | "HEAD" | "POST"; body?: string; headers?: Record<string, string> }
) => Promise<FetchResult>;

export interface ServiceMeasurement {
  name: string;
  endpoint: string;
  status: number;
  latencyMs: number | null;
  tlsOk: boolean;
  protocol: ProtocolKind;
  protocolOk: boolean;
  error?: string;
}

export interface ProbeOutput {
  score: ScoreResult;
  evidence: EvidenceObject;
  responseHash: `0x${string}`;
  junk: boolean;
  optOut: boolean;
  name: string;
  description: string;
  image: string;
  x402: boolean;
  protocols: ProtocolKind[];
  uriHost: string | null;
  regStatus: "ok" | "junk" | "error";
  latencyMs: number | null;
}

const JUNK_HOSTS = new Set(["localhost", "0.0.0.0", "::1"]);

export function hostOf(uri: string | null | undefined): string | null {
  if (!uri) return null;
  if (uri.startsWith("ipfs://")) return "ipfs";
  if (uri.startsWith("data:")) return "data";
  try {
    return new URL(uri).hostname.toLowerCase().replace(/^\[|\]$/g, "");
  } catch {
    return null;
  }
}

export function isJunkHost(host: string | null): boolean {
  if (!host) return true;
  if (JUNK_HOSTS.has(host) || host.endsWith(".localhost") || host.endsWith(".local")) return true;
  if (isIP(host) && isBlockedIp(host)) return true;
  return false;
}

function decodeDataUri(uri: string): string | null {
  const match = /^data:([^,]*),(.*)$/s.exec(uri);
  if (!match) return null;
  const meta = match[1];
  const data = match[2];
  if (/;base64/i.test(meta)) {
    return Buffer.from(data, "base64").toString("utf8");
  }
  try {
    return decodeURIComponent(data);
  } catch {
    return data;
  }
}

function ipfsUrls(uri: string): string[] {
  const cid = uri.replace(/^ipfs:\/\//, "").replace(/^ipfs\//, "");
  return IPFS_GATEWAYS.map((gateway) => `${gateway}${cid}`);
}

async function fetchFirst(fetcher: ProbeFetcher, urls: string[]): Promise<FetchResult & { url: string }> {
  let last: FetchResult & { url: string } = {
    url: urls[0] ?? "",
    status: 0,
    body: "",
    headers: {},
    latencyMs: 0,
    tlsOk: false,
    error: "no_url",
  };
  for (const url of urls) {
    const result = await fetcher(url, { method: "GET" });
    last = { ...result, url };
    if (result.status >= 200 && result.status < 300 && result.body) return last;
  }
  return last;
}

function parseJson(body: string): unknown | null {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function ssePayload(body: string): unknown[] {
  const out: unknown[] = [];
  for (const line of body.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    const json = parseJson(payload);
    if (json) out.push(json);
  }
  return out;
}

function rpcResult(body: string, contentType: string): Record<string, unknown> | null {
  if (contentType.includes("text/event-stream")) {
    const events = ssePayload(body);
    const hit = events.find((item) => item && typeof item === "object" && "result" in (item as object));
    return (hit as Record<string, unknown>) ?? null;
  }
  const json = parseJson(body);
  if (!json || typeof json !== "object") return null;
  return json as Record<string, unknown>;
}

async function checkMcp(fetcher: ProbeFetcher, endpoint: string): Promise<boolean> {
  for (const version of ["2025-06-18", "2025-03-26"]) {
    const init = await fetcher(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: version,
          capabilities: {},
          clientInfo: { name: "Valid8", version: "1.0" },
        },
      }),
    });
    const contentType = (init.headers["content-type"] ?? "").toLowerCase();
    const parsed = rpcResult(init.body, contentType);
    const result = parsed?.result as Record<string, unknown> | undefined;
    if (!result || (!result.serverInfo && !result.capabilities)) continue;
    const tools = await fetcher(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    const toolsType = (tools.headers["content-type"] ?? "").toLowerCase();
    const toolsParsed = rpcResult(tools.body, toolsType);
    const toolsResult = toolsParsed?.result as Record<string, unknown> | undefined;
    if (toolsResult && (Array.isArray(toolsResult.tools) || toolsResult.serverInfo)) return true;
    if (result.serverInfo && Array.isArray((result as { tools?: unknown }).tools)) return true;
  }
  return false;
}

function cardValid(json: unknown): boolean {
  if (!json || typeof json !== "object") return false;
  const rec = json as Record<string, unknown>;
  const hasName = typeof rec.name === "string" && rec.name.trim().length > 0;
  const hasUrl = typeof rec.url === "string" || typeof rec.endpoint === "string";
  const hasSkills = Array.isArray(rec.skills) || (rec.capabilities != null && typeof rec.capabilities === "object");
  return hasName && hasUrl && hasSkills;
}

async function checkA2a(fetcher: ProbeFetcher, endpoint: string): Promise<boolean> {
  const direct = await fetcher(endpoint, { method: "GET" });
  if (cardValid(parseJson(direct.body))) return true;
  try {
    const origin = new URL(endpoint).origin;
    const card = await fetcher(`${origin}/.well-known/agent-card.json`, { method: "GET" });
    return cardValid(parseJson(card.body));
  } catch {
    return false;
  }
}

async function checkOpenApi(fetcher: ProbeFetcher, endpoint: string): Promise<boolean> {
  let origin: string;
  try {
    origin = new URL(endpoint).origin;
  } catch {
    return false;
  }
  for (const path of ["/.well-known/openapi.json", "/openapi.json", "/.well-known/agent.json"]) {
    const res = await fetcher(`${origin}${path}`, { method: "GET" });
    const json = parseJson(res.body);
    if (json && typeof json === "object") return true;
  }
  return false;
}

function livenessOf(status: number, tlsOk: boolean, error?: string): Liveness {
  if (error && status === 0) return "down";
  if (status >= 200 && status < 300 && tlsOk) return "up";
  if (status === 401 || status === 403 || (status >= 200 && status < 400)) return "gated";
  return "down";
}

async function domainOk(
  fetcher: ProbeFetcher,
  endpointHost: string,
  agentUriHost: string | null,
  agentId: number
): Promise<boolean> {
  if (agentUriHost && endpointHost === agentUriHost) return true;
  const res = await fetcher(`https://${endpointHost}/.well-known/agent-registration.json`, { method: "GET" });
  const json = parseJson(res.body) as { registrations?: unknown } | null;
  if (!json || !Array.isArray(json.registrations)) return false;
  return json.registrations.some((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const row = entry as Record<string, unknown>;
    const registry = String(row.agentRegistry ?? "").toLowerCase();
    const id = Number(row.agentId);
    return (
      registry === "eip155:8453:0x8004a169fb4a3325136eb29fa0ceb6d2e539a432" && id === agentId
    );
  });
}

export async function probeAgent(input: {
  agentId: number;
  agentURI: string;
  probedAt: number;
  historyLiveness?: boolean[];
  fetcher: ProbeFetcher;
}): Promise<ProbeOutput> {
  const measurements: Record<string, unknown> = {
    userAgent: USER_AGENT,
    requestHeaders: { accept: "*/*", "user-agent": USER_AGENT },
  };
  const uriHost = hostOf(input.agentURI);
  const junkHost = isJunkHost(uriHost) || !input.agentURI.trim();
  let registrationBody = "";
  let registrationStatus = 0;
  let registrationError: string | undefined;
  let resolved = false;

  if (!junkHost && input.agentURI.startsWith("data:")) {
    const decoded = decodeDataUri(input.agentURI);
    if (decoded != null) {
      registrationBody = decoded;
      registrationStatus = 200;
      resolved = true;
    }
  } else if (!junkHost && input.agentURI.startsWith("ipfs://")) {
    const fetched = await fetchFirst(input.fetcher, ipfsUrls(input.agentURI));
    registrationBody = fetched.body;
    registrationStatus = fetched.status;
    registrationError = fetched.error;
    resolved = fetched.status >= 200 && fetched.status < 300 && fetched.body.length > 0;
  } else if (!junkHost && /^https?:\/\//i.test(input.agentURI)) {
    const opt = await input.fetcher(
      `https://${uriHost}/.well-known/valid8-optout.txt`,
      { method: "GET" }
    );
    if (/disallow/i.test(opt.body)) {
      const score = scoreAgent({
        registrationResolved: false,
        registrationJsonValid: false,
        eipFieldsOk: false,
        nameDescriptionOk: false,
        hasHttpEndpoint: false,
        liveness: "down",
        protocol: "none",
        domainVerified: false,
        latencyMs: null,
        historyLiveness: input.historyLiveness ?? [],
        junk: true,
      });
      const evidence: EvidenceObject = {
        rubric: "rubric-v1",
        agentId: input.agentId,
        agentURI: input.agentURI,
        probedAt: input.probedAt,
        score: 0,
        breakdown: score.breakdown,
        measurements: { ...measurements, optOut: true },
      };
      return {
        score,
        evidence,
        responseHash: responseHashOf(evidence),
        junk: true,
        optOut: true,
        name: "",
        description: "",
        image: "",
        x402: false,
        protocols: [],
        uriHost,
        regStatus: "junk",
        latencyMs: null,
      };
    }
    const fetched = await input.fetcher(input.agentURI, { method: "GET" });
    registrationBody = fetched.body;
    registrationStatus = fetched.status;
    registrationError = fetched.error;
    resolved = fetched.status >= 200 && fetched.status < 300 && fetched.body.length > 0;
  }

  const json = resolved ? parseJson(registrationBody) : null;
  const parsed = parseRegistration(json);
  const httpServices = parsed.services
    .filter((service) => /^https?:\/\//i.test(service.endpoint))
    .slice(0, 5);
  const serviceRows: ServiceMeasurement[] = [];
  const latencies: number[] = [];
  let bestLiveness: Liveness = "down";
  let bestProtocol: ProtocolKind = "none";
  let domainVerified = false;
  const protocolRank: Record<ProtocolKind, number> = { none: 0, web: 1, openapi: 2, a2a: 3, mcp: 3 };

  for (const service of httpServices) {
    let endpointHost: string | null = null;
    try {
      endpointHost = new URL(service.endpoint).hostname.toLowerCase();
    } catch {
      endpointHost = null;
    }
    if (isJunkHost(endpointHost)) {
      serviceRows.push({
        name: service.name,
        endpoint: service.endpoint,
        status: 0,
        latencyMs: null,
        tlsOk: false,
        protocol: "none",
        protocolOk: false,
        error: "junk_endpoint",
      });
      continue;
    }
    let live = await input.fetcher(service.endpoint, { method: "GET" });
    if (live.status === 0) {
      const head = await input.fetcher(service.endpoint, { method: "HEAD" });
      if (head.status > 0) live = head;
    }
    const level = livenessOf(live.status, live.tlsOk, live.error);
    if (level === "up") bestLiveness = "up";
    else if (level === "gated" && bestLiveness === "down") bestLiveness = "gated";
    if (live.latencyMs > 0) latencies.push(live.latencyMs);
    const name = service.name.toLowerCase();
    let protocol: ProtocolKind = "none";
    let protocolOk = false;
    if (level !== "down" && name === "mcp" && (await checkMcp(input.fetcher, service.endpoint))) {
      protocol = "mcp";
      protocolOk = true;
    } else if (level !== "down" && (name === "a2a" || name === "agent") && (await checkA2a(input.fetcher, service.endpoint))) {
      protocol = "a2a";
      protocolOk = true;
    } else if (level === "up" && (await checkOpenApi(input.fetcher, service.endpoint))) {
      protocol = "openapi";
      protocolOk = true;
    } else if (level === "up") {
      protocol = "web";
      protocolOk = true;
    }
    if (protocolRank[protocol] > protocolRank[bestProtocol]) bestProtocol = protocol;
    if (!domainVerified && endpointHost) {
      domainVerified = await domainOk(input.fetcher, endpointHost, uriHost, input.agentId);
    }
    serviceRows.push({
      name: service.name,
      endpoint: service.endpoint,
      status: live.status,
      latencyMs: live.latencyMs,
      tlsOk: live.tlsOk,
      protocol,
      protocolOk,
      error: live.error,
    });
  }

  const noServices = parsed.services.length === 0;
  const junk = junkHost || noServices;
  const score = scoreAgent({
    registrationResolved: resolved,
    registrationJsonValid: json != null,
    eipFieldsOk: parsed.eipFieldsOk,
    nameDescriptionOk: parsed.nameDescriptionOk,
    hasHttpEndpoint: httpServices.length > 0,
    liveness: bestLiveness,
    protocol: bestProtocol,
    domainVerified,
    latencyMs: median(latencies),
    historyLiveness: input.historyLiveness ?? [],
    junk,
  });
  measurements.registration = {
    status: registrationStatus,
    bytes: registrationBody.length,
    error: registrationError ?? null,
  };
  measurements.services = serviceRows;
  measurements.domainVerified = domainVerified;
  const evidence: EvidenceObject = {
    rubric: "rubric-v1",
    agentId: input.agentId,
    agentURI: input.agentURI,
    probedAt: input.probedAt,
    score: score.score,
    breakdown: score.breakdown,
    measurements,
  };
  const protocols = [...new Set(serviceRows.map((row) => row.protocol).filter((item) => item !== "none"))];
  const latencyMs = median(latencies);
  return {
    score,
    evidence,
    responseHash: responseHashOf(evidence),
    junk,
    optOut: false,
    name: parsed.name.slice(0, 120),
    description: parsed.description.slice(0, 280),
    image: "",
    x402: parsed.x402,
    protocols,
    uriHost,
    regStatus: junk ? "junk" : resolved || httpServices.length > 0 ? "ok" : "error",
    latencyMs,
  };
}

export function emptyBreakdown(): Breakdown {
  return scoreAgent({
    registrationResolved: false,
    registrationJsonValid: false,
    eipFieldsOk: false,
    nameDescriptionOk: false,
    hasHttpEndpoint: false,
    liveness: "down",
    protocol: "none",
    domainVerified: false,
    latencyMs: null,
    historyLiveness: [],
    junk: true,
  }).breakdown;
}
