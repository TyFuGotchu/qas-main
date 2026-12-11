import { decodeEventLog, type Hex, type Log } from "viem";

export const ERC20_TRANSFER = {
  type: "event",
  name: "Transfer",
  inputs: [
    { name: "from", type: "address", indexed: true },
    { name: "to", type: "address", indexed: true },
    { name: "value", type: "uint256", indexed: false },
  ],
} as const;

export interface BurnCheckInput {
  logs: Log[];
  tokenAddress: `0x${string}`;
  from: `0x${string}`;
  sink: `0x${string}`;
  requiredWei: bigint;
  confirmations: number;
  txHash: `0x${string}`;
  alreadyUsed: boolean;
}

export interface BurnCheckResult {
  ok: boolean;
  reason?: string;
  amount?: bigint;
  credits?: number;
}

/**
 * Confirm a plain ERC-20 transfer to the burn sink.
 * The caller supplies the receipt logs. This function does not send a transaction.
 */
export function verifyBurnTransfer(input: BurnCheckInput, priceWei: bigint): BurnCheckResult {
  if (input.alreadyUsed) return { ok: false, reason: "tx_already_used" };
  if (input.confirmations < 2) return { ok: false, reason: "need_two_confirmations" };
  if (priceWei <= 0n) return { ok: false, reason: "price_unset" };
  let matched: bigint | null = null;
  for (const log of input.logs) {
    if (log.address.toLowerCase() !== input.tokenAddress.toLowerCase()) continue;
    try {
      const decoded = decodeEventLog({
        abi: [ERC20_TRANSFER],
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName !== "Transfer") continue;
      const args = decoded.args as { from: string; to: string; value: bigint };
      if (args.from.toLowerCase() !== input.from.toLowerCase()) continue;
      if (args.to.toLowerCase() !== input.sink.toLowerCase()) continue;
      matched = (matched ?? 0n) + args.value;
    } catch {
      continue;
    }
  }
  if (matched == null) return { ok: false, reason: "transfer_not_found" };
  if (matched < input.requiredWei) return { ok: false, reason: "amount_too_small", amount: matched };
  return {
    ok: true,
    amount: matched,
    credits: Number(matched / priceWei),
  };
}

export function burnPriceWei(tokens: number): bigint {
  return BigInt(tokens) * 10n ** 18n;
}

export function unusedTxHash(hash: Hex): Hex {
  return hash;
}
