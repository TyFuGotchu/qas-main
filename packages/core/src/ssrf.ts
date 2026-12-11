import { BlockList, isIP } from "node:net";
import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";

const BLOCKED = new BlockList();
BLOCKED.addSubnet("0.0.0.0", 8, "ipv4");
BLOCKED.addSubnet("10.0.0.0", 8, "ipv4");
BLOCKED.addSubnet("100.64.0.0", 10, "ipv4");
BLOCKED.addSubnet("127.0.0.0", 8, "ipv4");
BLOCKED.addSubnet("169.254.0.0", 16, "ipv4");
BLOCKED.addSubnet("172.16.0.0", 12, "ipv4");
BLOCKED.addSubnet("192.168.0.0", 16, "ipv4");
BLOCKED.addSubnet("224.0.0.0", 4, "ipv4");
BLOCKED.addSubnet("240.0.0.0", 4, "ipv4");
BLOCKED.addAddress("255.255.255.255", "ipv4");
BLOCKED.addSubnet("::", 128, "ipv6");
BLOCKED.addSubnet("::1", 128, "ipv6");
BLOCKED.addSubnet("fc00::", 7, "ipv6");
BLOCKED.addSubnet("fe80::", 10, "ipv6");
BLOCKED.addSubnet("ff00::", 8, "ipv6");

export const ALLOWED_PORTS = new Set<number>();
for (const port of [80, 443, 8080, 8443]) ALLOWED_PORTS.add(port);
for (let port = 3000; port <= 3999; port++) ALLOWED_PORTS.add(port);
for (let port = 5000; port <= 5999; port++) ALLOWED_PORTS.add(port);
for (let port = 8000; port <= 8999; port++) ALLOWED_PORTS.add(port);

export type Resolver = (hostname: string) => Promise<string[]>;

export class SsrfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfError";
  }
}

export function isBlockedIp(address: string): boolean {
  const ip = address.toLowerCase();
  if (ip.startsWith("::ffff:")) {
    const mapped = ip.slice(7);
    if (isIP(mapped) === 4) return isBlockedIp(mapped);
  }
  const kind = isIP(ip);
  if (kind === 0) return true;
  return BLOCKED.check(ip, kind === 4 ? "ipv4" : "ipv6");
}

export function portAllowed(port: number): boolean {
  return ALLOWED_PORTS.has(port);
}

export async function defaultResolver(hostname: string): Promise<string[]> {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  return records.map((record) => record.address);
}

export interface PlannedRequest {
  url: URL;
  hostname: string;
  port: number;
  ips: string[];
  pinnedIp: string;
  family: 4 | 6;
}

/** Validate scheme, port, credentials, and every resolved address. */
export async function planRequest(
  rawUrl: string,
  resolver: Resolver = defaultResolver
): Promise<PlannedRequest> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new SsrfError("invalid_url");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SsrfError("scheme_not_allowed");
  }
  if (url.username || url.password) throw new SsrfError("credentials_not_allowed");
  const port = url.port
    ? Number(url.port)
    : url.protocol === "https:"
      ? 443
      : 80;
  if (!portAllowed(port)) throw new SsrfError("port_not_allowed");
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  const literal = isIP(hostname);
  const ips = literal ? [hostname] : await resolver(hostname);
  if (ips.length === 0) throw new SsrfError("dns_empty");
  for (const ip of ips) {
    if (isBlockedIp(ip)) throw new SsrfError("address_not_allowed");
  }
  const pinnedIp = ips[0];
  return {
    url,
    hostname,
    port,
    ips,
    pinnedIp,
    family: isIP(pinnedIp) === 6 ? 6 : 4,
  };
}

export interface SafeResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  truncated: boolean;
  finalUrl: string;
  pinnedIp: string;
  tlsOk: boolean;
}

export interface SafeFetchInit {
  method?: "GET" | "HEAD" | "POST";
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  resolver?: Resolver;
}

const STRIPPED = new Set([
  "authorization",
  "cookie",
  "proxy-authorization",
  "set-cookie",
]);

function safeHeaders(input: Record<string, string> | undefined, host: string, userAgent: string): Record<string, string> {
  const headers: Record<string, string> = {
    "user-agent": userAgent,
    accept: "*/*",
    host,
  };
  for (const [key, value] of Object.entries(input ?? {})) {
    if (STRIPPED.has(key.toLowerCase())) continue;
    if (key.toLowerCase() === "host") continue;
    headers[key.toLowerCase()] = value;
  }
  headers["user-agent"] = userAgent;
  return headers;
}

function sendPinned(
  plan: PlannedRequest,
  init: SafeFetchInit,
  userAgent: string
): Promise<{ status: number; headers: http.IncomingHttpHeaders; chunks: Buffer[]; truncated: boolean }> {
  const timeoutMs = init.timeoutMs ?? 8000;
  const maxBytes = init.maxBytes ?? 256 * 1024;
  const isHttps = plan.url.protocol === "https:";
  const mod = isHttps ? https : http;
  const headers = safeHeaders(init.headers, plan.url.host, userAgent);
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (value: { status: number; headers: http.IncomingHttpHeaders; chunks: Buffer[]; truncated: boolean }) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const req = mod.request(
      {
        protocol: plan.url.protocol,
        hostname: plan.pinnedIp,
        port: plan.port,
        path: `${plan.url.pathname}${plan.url.search}`,
        method: init.method ?? "GET",
        headers,
        servername: plan.hostname,
        timeout: timeoutMs,
        lookup: (_hostname, options, callback) => {
          const done = typeof options === "function" ? options : callback;
          done(null, plan.pinnedIp, plan.family);
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes) {
            req.destroy();
            res.destroy();
            finish({ status: res.statusCode ?? 0, headers: res.headers, chunks, truncated: true });
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          finish({ status: res.statusCode ?? 0, headers: res.headers, chunks, truncated: false });
        });
        res.on("error", (error) => {
          if (!settled) reject(error);
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new SsrfError("timeout"));
    });
    req.on("error", reject);
    if (init.body && (init.method ?? "GET") !== "GET" && (init.method ?? "GET") !== "HEAD") {
      req.write(init.body);
    }
    req.end();
  });
}

function headerMap(headers: http.IncomingHttpHeaders): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value == null) continue;
    out[key.toLowerCase()] = Array.isArray(value) ? value.join(", ") : value;
  }
  return out;
}

/**
 * Fetch one URL with the SSRF guard. Redirects are followed manually, and
 * every hop is planned again. The TCP connection is pinned to the IP that
 * passed the check.
 */
export async function safeFetch(
  rawUrl: string,
  init: SafeFetchInit = {},
  userAgent = "Valid8-Validator/1.0 (+https://quicksilveralgo.com/valid8/methodology)"
): Promise<SafeResponse> {
  const maxRedirects = init.maxRedirects ?? 3;
  let current = rawUrl;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const plan = await planRequest(current, init.resolver);
    const sent = await sendPinned(plan, init, userAgent);
    const headers = headerMap(sent.headers);
    const location = headers.location;
    const redirect = sent.status >= 300 && sent.status < 400 && location;
    if (redirect) {
      if (hop === maxRedirects) throw new SsrfError("too_many_redirects");
      current = new URL(location, current).toString();
      continue;
    }
    return {
      status: sent.status,
      headers,
      body: Buffer.concat(sent.chunks).toString("utf8"),
      truncated: sent.truncated,
      finalUrl: current,
      pinnedIp: plan.pinnedIp,
      tlsOk: plan.url.protocol === "https:" && sent.status > 0,
    };
  }
  throw new SsrfError("too_many_redirects");
}
