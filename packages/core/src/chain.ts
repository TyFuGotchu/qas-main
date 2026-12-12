import {
  createPublicClient,
  decodeFunctionResult,
  encodeFunctionData,
  fallback,
  http,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { BASE_CHAIN_ID, DEFAULT_RPC_URLS, IDENTITY_REGISTRY, MULTICALL3 } from "./constants";

export function createTokenBucket(requestsPerSecond: number) {
  const interval = 1000 / requestsPerSecond;
  let next = 0;
  return {
    async take(count = 1): Promise<void> {
      const now = Date.now();
      const start = Math.max(now, next);
      next = start + interval * count;
      const wait = start - now;
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    },
  };
}

export function rpcUrlsFromEnv(raw = process.env.RPC_URLS): string[] {
  const list = (raw ?? DEFAULT_RPC_URLS.join(","))
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length > 0 ? list : [...DEFAULT_RPC_URLS];
}

export async function filterLiveRpcs(
  urls: string[],
  fetcher: typeof fetch = fetch,
  expectedChainId = BASE_CHAIN_ID
): Promise<string[]> {
  const live: string[] = [];
  for (const url of urls) {
    try {
      const response = await fetcher(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
        signal: AbortSignal.timeout(4000),
      });
      const json = (await response.json()) as { result?: string };
      if (!json.result) continue;
      if (Number.parseInt(json.result, 16) === expectedChainId) live.push(url);
    } catch {
      // Drop endpoints that fail the startup check.
    }
  }
  return live;
}

export function makePublicClient(urls: string[], chainId = BASE_CHAIN_ID) {
  const chain = chainId === baseSepolia.id ? baseSepolia : base;
  const rps = Number(process.env.RPC_RPS ?? 10);
  const transports = urls.map((url) => {
    const bucket = createTokenBucket(rps);
    return http(url, {
      batch: false,
      timeout: 20_000,
      retryCount: 1,
      fetchFn: async (input, init) => {
        await bucket.take(1);
        return fetch(input, init);
      },
    });
  });
  return createPublicClient({
    chain,
    transport: fallback(transports, { rank: false }),
  });
}

export const identityAbi = [
  {
    type: "function",
    name: "ownerOf",
    stateMutability: "view",
    inputs: [{ name: "agentId", type: "uint256" }],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "tokenURI",
    stateMutability: "view",
    inputs: [{ name: "agentId", type: "uint256" }],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "name",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "event",
    name: "Registered",
    inputs: [
      { name: "agentId", type: "uint256", indexed: true },
      { name: "agentURI", type: "string", indexed: false },
      { name: "owner", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "URIUpdated",
    inputs: [
      { name: "agentId", type: "uint256", indexed: true },
      { name: "newURI", type: "string", indexed: false },
      { name: "updatedBy", type: "address", indexed: true },
    ],
  },
] as const;

export const multicallAbi = [
  {
    type: "function",
    name: "aggregate3",
    stateMutability: "view",
    inputs: [
      {
        name: "calls",
        type: "tuple[]",
        components: [
          { name: "target", type: "address" },
          { name: "allowFailure", type: "bool" },
          { name: "callData", type: "bytes" },
        ],
      },
    ],
    outputs: [
      {
        name: "returnData",
        type: "tuple[]",
        components: [
          { name: "success", type: "bool" },
          { name: "returnData", type: "bytes" },
        ],
      },
    ],
  },
] as const;

type ChainClient = ReturnType<typeof makePublicClient>;

export async function readTokenUris(
  client: ChainClient,
  ids: number[],
  registry: `0x${string}` = IDENTITY_REGISTRY
): Promise<Array<{ id: number; uri: string | null }>> {
  if (ids.length === 0) return [];
  let size = Math.min(ids.length, 120);
  let offset = 0;
  const out: Array<{ id: number; uri: string | null }> = [];
  while (offset < ids.length) {
    const slice = ids.slice(offset, offset + size);
    try {
      const calls = slice.map((id) => ({
        target: registry,
        allowFailure: true,
        callData: encodeFunctionData({
          abi: identityAbi,
          functionName: "tokenURI",
          args: [BigInt(id)],
        }),
      }));
      const results = await client.readContract({
        address: MULTICALL3,
        abi: multicallAbi,
        functionName: "aggregate3",
        args: [calls],
      });
      results.forEach((result, index) => {
        if (!result.success || result.returnData === "0x") {
          out.push({ id: slice[index], uri: null });
          return;
        }
        try {
          const uri = decodeFunctionResult({
            abi: identityAbi,
            functionName: "tokenURI",
            data: result.returnData,
          });
          out.push({ id: slice[index], uri: uri || null });
        } catch {
          out.push({ id: slice[index], uri: null });
        }
      });
      offset += slice.length;
      size = Math.min(120, size);
    } catch {
      if (size <= 1) {
        out.push({ id: slice[0], uri: null });
        offset += 1;
        size = 1;
      } else {
        size = Math.max(1, Math.floor(size / 2));
      }
    }
  }
  return out;
}

export async function readOwners(
  client: ChainClient,
  ids: number[],
  registry: `0x${string}` = IDENTITY_REGISTRY
): Promise<Array<{ id: number; owner: string | null }>> {
  if (ids.length === 0) return [];
  let size = Math.min(ids.length, 100);
  let offset = 0;
  const out: Array<{ id: number; owner: string | null }> = [];
  while (offset < ids.length) {
    const slice = ids.slice(offset, offset + size);
    try {
      const calls = slice.map((id) => ({
        target: registry,
        allowFailure: true,
        callData: encodeFunctionData({
          abi: identityAbi,
          functionName: "ownerOf",
          args: [BigInt(id)],
        }),
      }));
      const results = await client.readContract({
        address: MULTICALL3,
        abi: multicallAbi,
        functionName: "aggregate3",
        args: [calls],
      });
      results.forEach((result, index) => {
        if (!result.success || result.returnData === "0x") {
          out.push({ id: slice[index], owner: null });
          return;
        }
        try {
          const owner = decodeFunctionResult({
            abi: identityAbi,
            functionName: "ownerOf",
            data: result.returnData,
          });
          const address = owner.toLowerCase();
          out.push({ id: slice[index], owner: /^0x[0-9a-f]{40}$/.test(address) ? address : null });
        } catch {
          out.push({ id: slice[index], owner: null });
        }
      });
      offset += slice.length;
      size = Math.min(100, size);
    } catch {
      if (size <= 1) {
        out.push({ id: slice[0], owner: null });
        offset += 1;
        size = 1;
      } else {
        size = Math.max(1, Math.floor(size / 2));
      }
    }
  }
  return out;
}

export async function discoverMaxAgentId(
  client: ChainClient,
  registry: `0x${string}` = IDENTITY_REGISTRY
): Promise<number> {
  const exists = async (id: number): Promise<boolean> => {
    try {
      await client.readContract({
        address: registry,
        abi: identityAbi,
        functionName: "ownerOf",
        args: [BigInt(id)],
      });
      return true;
    } catch {
      return false;
    }
  };
  if (!(await exists(0)) && !(await exists(1))) return -1;
  let high = 1;
  while (await exists(high)) {
    if (high > 8_000_000) break;
    high *= 2;
  }
  let low = Math.floor(high / 2);
  while (low + 1 < high) {
    const mid = Math.floor((low + high) / 2);
    if (await exists(mid)) low = mid;
    else high = mid;
  }
  return low;
}
