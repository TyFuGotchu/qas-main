import { createPublicClient, formatEther, getAddress, http, type Log } from "viem";
import { base } from "viem/chains";

const erc20Balance = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "balance", type: "uint256" }],
  },
] as const;

const balanceCache = new Map<string, { wei: bigint; at: number }>();
let ethCache: { value: string | null; at: number } | null = null;

function rpcUrl(): string {
  const first = process.env.RPC_URLS?.split(",")[0]?.trim();
  return first || "https://mainnet.base.org";
}

function client() {
  return createPublicClient({
    chain: base,
    transport: http(rpcUrl(), { timeout: 4_000, retryCount: 0 }),
  });
}

export function isAddress(value: string): value is `0x${string}` {
  return /^0x[0-9a-fA-F]{40}$/.test(value);
}

/** Current token balance, cached 60 seconds. Returns null when the read fails. */
export async function cachedTokenBalance(token: string, wallet: string): Promise<bigint | null> {
  if (!isAddress(token) || !isAddress(wallet)) return null;
  const key = `${token.toLowerCase()}:${wallet.toLowerCase()}`;
  const hit = balanceCache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.wei;
  try {
    const wei = await client().readContract({
      address: getAddress(token),
      abi: erc20Balance,
      functionName: "balanceOf",
      args: [getAddress(wallet)],
    });
    balanceCache.set(key, { wei, at: Date.now() });
    return wei;
  } catch {
    return null;
  }
}

/** Public ETH balance of the writer wallet. Null when unset or the RPC read fails. */
export async function writerEthBalance(address: string | undefined): Promise<string | null> {
  if (!address || !isAddress(address)) return null;
  if (ethCache && Date.now() - ethCache.at < 60_000) return ethCache.value;
  try {
    const wei = await client().getBalance({ address: getAddress(address) });
    const value = formatEther(wei);
    ethCache = { value, at: Date.now() };
    return value;
  } catch {
    ethCache = { value: null, at: Date.now() };
    return null;
  }
}

export async function readBurnReceipt(txHash: `0x${string}`): Promise<{ logs: Log[]; confirmations: number; blockNumber: number } | null> {
  try {
    const rpc = client();
    const receipt = await rpc.getTransactionReceipt({ hash: txHash });
    const head = await rpc.getBlockNumber();
    const confirmations = Number(head - receipt.blockNumber) + 1;
    return { logs: receipt.logs, confirmations, blockNumber: Number(receipt.blockNumber) };
  } catch {
    return null;
  }
}
