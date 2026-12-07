import { createPublicClient, erc20Abi, formatUnits, http, parseAbi, type PublicClient } from "viem";
import { base } from "viem/chains";

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const OWNER_ABI = parseAbi(["function owner() view returns (address)"]);

let cachedClient: PublicClient | null = null;

export function hasBaseRpcUrl(): boolean {
  return Boolean(process.env.BASE_RPC_URL?.trim());
}

export function getBaseClient(): PublicClient {
  if (!cachedClient) {
    const url = process.env.BASE_RPC_URL?.trim() || "https://mainnet.base.org";
    cachedClient = createPublicClient({
      chain: base,
      transport: http(url, { timeout: 10_000, retryCount: 1 }),
    }) as PublicClient;
  }
  return cachedClient;
}

async function safeRead<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

export interface TokenMetadata {
  isContract: boolean;
  name: string | null;
  symbol: string | null;
  decimals: number;
  totalSupply: string | null;
  ownerAddress: string | null;
}

export async function readTokenMetadata(address: `0x${string}`): Promise<TokenMetadata> {
  const client = getBaseClient();
  const code = await client.getCode({ address });

  if (!code || code === "0x") {
    return {
      isContract: false,
      name: null,
      symbol: null,
      decimals: 18,
      totalSupply: null,
      ownerAddress: null,
    };
  }

  const [name, symbol, decimalsRaw, totalSupplyRaw, owner] = await Promise.all([
    safeRead(() => client.readContract({ address, abi: erc20Abi, functionName: "name" })),
    safeRead(() => client.readContract({ address, abi: erc20Abi, functionName: "symbol" })),
    safeRead(() => client.readContract({ address, abi: erc20Abi, functionName: "decimals" })),
    safeRead(() => client.readContract({ address, abi: erc20Abi, functionName: "totalSupply" })),
    safeRead(() => client.readContract({ address, abi: OWNER_ABI, functionName: "owner" })),
  ]);

  const decimals = typeof decimalsRaw === "number" ? decimalsRaw : 18;

  return {
    isContract: true,
    name: typeof name === "string" ? name : null,
    symbol: typeof symbol === "string" ? symbol : null,
    decimals,
    totalSupply:
      typeof totalSupplyRaw === "bigint" ? formatUnits(totalSupplyRaw, decimals) : null,
    ownerAddress: typeof owner === "string" ? owner.toLowerCase() : null,
  };
}

export async function readTokenBalance(
  token: `0x${string}`,
  wallet: `0x${string}`
): Promise<bigint | null> {
  const client = getBaseClient();
  return safeRead(() =>
    client.readContract({
      address: token,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [wallet],
    })
  );
}

export async function readTokenDecimals(token: `0x${string}`): Promise<number> {
  const client = getBaseClient();
  const decimals = await safeRead(() =>
    client.readContract({ address: token, abi: erc20Abi, functionName: "decimals" })
  );
  return typeof decimals === "number" ? decimals : 18;
}

export interface BurnVerification {
  ok: boolean;
  amountRaw?: string;
  error?: string;
}

export async function verifyBurnTransaction(input: {
  txHash: `0x${string}`;
  wallet: `0x${string}`;
  token: `0x${string}`;
  burn: `0x${string}`;
}): Promise<BurnVerification> {
  const client = getBaseClient();

  let receipt;
  try {
    receipt = await client.getTransactionReceipt({ hash: input.txHash });
  } catch {
    return { ok: false, error: "That transaction was not found on Base yet. Wait for a confirmation and retry." };
  }

  if (receipt.status !== "success") {
    return { ok: false, error: "That transaction reverted on Base." };
  }

  const wallet = input.wallet.toLowerCase();
  const burn = input.burn.toLowerCase();
  const token = input.token.toLowerCase();

  if (receipt.from.toLowerCase() !== wallet) {
    return { ok: false, error: "That transaction was not sent by the connected wallet." };
  }

  let amount = BigInt(0);
  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== token) continue;
    if ((log.topics[0] ?? "").toLowerCase() !== TRANSFER_TOPIC) continue;

    const fromTopic = log.topics[1];
    const toTopic = log.topics[2];
    if (!fromTopic || !toTopic) continue;

    const from = `0x${fromTopic.slice(26)}`.toLowerCase();
    const to = `0x${toTopic.slice(26)}`.toLowerCase();

    if (from !== wallet || to !== burn) continue;

    try {
      amount += BigInt(log.data);
    } catch {
      continue;
    }
  }

  if (amount === BigInt(0)) {
    return {
      ok: false,
      error: "No $TRIPWIRE transfer to the burn address from this wallet was found in that transaction.",
    };
  }

  return { ok: true, amountRaw: amount.toString() };
}
