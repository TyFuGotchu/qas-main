import { createPublicClient, encodeFunctionData, http, type Hex } from "viem";
import { base } from "viem/chains";
import { BASE_USDC } from "../packages/core/src/constants";
import { BURN_SINK_DEAD } from "../packages/core/src/constants";

const erc20 = [
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ type: "uint8" }] },
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
] as const;

const tokenArg = (process.argv[2] || process.env.TOKEN_ADDRESS || "").trim();
const rpc = (process.env.RPC_URLS || "https://mainnet.base.org").split(",")[0].trim();
const client = createPublicClient({ chain: base, transport: http(rpc) });

async function readMeta(address: `0x${string}`) {
  const [name, symbol, decimals, code] = await Promise.all([
    client.readContract({ address, abi: erc20, functionName: "name" }).catch(() => ""),
    client.readContract({ address, abi: erc20, functionName: "symbol" }).catch(() => ""),
    client.readContract({ address, abi: erc20, functionName: "decimals" }).catch(() => -1),
    client.getBytecode({ address }),
  ]);
  return { name: String(name), symbol: String(symbol), decimals: Number(decimals), bytes: code && code !== "0x" ? (code.length - 2) / 2 : 0 };
}

function classifyRevert(message: string): "balance" | "self" | "other" {
  const text = message.toLowerCase();
  if (text.includes("self") || text.includes("transfer to") && text.includes("own")) return "self";
  if (text.includes("insufficient") || text.includes("balance") || text.includes("exceeds")) return "balance";
  return "other";
}

async function main() {
  console.log("check-burn: read-only. This script does not send a transaction.");
  const usdc = await readMeta(BASE_USDC);
  const usdcPass = usdc.symbol === "USDC" && usdc.decimals === 6 && usdc.bytes > 0;
  console.log(`USDC ${BASE_USDC} name=${usdc.name} symbol=${usdc.symbol} decimals=${usdc.decimals} bytes=${usdc.bytes} ${usdcPass ? "PASS" : "FAIL"}`);

  if (!tokenArg) {
    console.log("TOKEN transfer-to-self: NOT-RUN. TOKEN_ADDRESS is unset, so no VLD8 token exists yet.");
    console.log(`Fallback sink if a later test fails: ${BURN_SINK_DEAD}`);
    console.log(usdcPass ? "PASS reserve token" : "FAIL reserve token");
    process.exit(usdcPass ? 0 : 1);
  }

  const token = tokenArg as `0x${string}`;
  const meta = await readMeta(token);
  console.log(`Token ${token} name=${meta.name} symbol=${meta.symbol} decimals=${meta.decimals} bytes=${meta.bytes}`);
  if (meta.bytes === 0) {
    console.log("FAIL: no bytecode at TOKEN_ADDRESS");
    process.exit(1);
  }
  const data = encodeFunctionData({
    abi: erc20,
    functionName: "transfer",
    args: [token, 10n ** 18n],
  });
  try {
    await client.call({
      to: token,
      data,
      account: "0x0000000000000000000000000000000000000001",
    });
    console.log("PASS: eth_call of transfer-to-self did not revert. A live 1-token transfer was not sent.");
  } catch (error) {
    const message = error instanceof Error ? error.message : "call failed";
    const kind = classifyRevert(message);
    if (kind === "self") {
      console.log("FAIL: the token appears to reject a transfer to its own address.");
      console.log(`Use BURN_SINK_ADDRESS=${BURN_SINK_DEAD}`);
      process.exit(1);
    }
    if (kind === "balance") {
      console.log("PASS: the call reached a balance check, which means transfer-to-self was not rejected first.");
      console.log("A live 1-token transfer was NOT sent. Repeat with a test token and your own key after review.");
    } else {
      console.log(`FAIL: eth_call reverted without a recognized balance error. ${message.slice(0, 240)}`);
      process.exit(1);
    }
  }
}

main().catch((error: unknown) => {
  console.log(`FAIL: ${error instanceof Error ? error.message : "error"}`);
  process.exit(1);
});
