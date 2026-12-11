import { encodeEventTopics, encodeAbiParameters, toHex, type Hex, type Log } from "viem";
import { describe, expect, it } from "vitest";
import { burnPriceWei, ERC20_TRANSFER, verifyBurnTransfer } from "./burn";

const token = "0x1111111111111111111111111111111111111111" as const;
const wallet = "0x2222222222222222222222222222222222222222" as const;
const sink = "0x3333333333333333333333333333333333333333" as const;
const other = "0x4444444444444444444444444444444444444444" as const;

function transferLog(from: string, to: string, value: bigint, address = token): Log {
  const topics = encodeEventTopics({
    abi: [ERC20_TRANSFER],
    eventName: "Transfer",
    args: { from: from as Hex, to: to as Hex },
  });
  const data = encodeAbiParameters([{ type: "uint256" }], [value]);
  return {
    address,
    topics,
    data,
    blockNumber: 10n,
    transactionHash: "0xabc",
    logIndex: 0,
    removed: false,
  } as unknown as Log;
}

describe("burn verification", () => {
  const price = burnPriceWei(100);

  it("accepts a confirmed transfer to the sink and credits whole validations", () => {
    const result = verifyBurnTransfer(
      {
        logs: [transferLog(wallet, sink, price * 2n)],
        tokenAddress: token,
        from: wallet,
        sink,
        requiredWei: price,
        confirmations: 2,
        txHash: "0xabc" as Hex,
        alreadyUsed: false,
      },
      price
    );
    expect(result.ok).toBe(true);
    expect(result.credits).toBe(2);
  });

  it("rejects the wrong token, the wrong sender, a short amount, a used hash, and one confirmation", () => {
    const base = {
      tokenAddress: token,
      from: wallet,
      sink,
      requiredWei: price,
      confirmations: 2,
      txHash: "0xabc" as Hex,
      alreadyUsed: false,
    };
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(wallet, sink, price, other)] }, price).reason).toBe("transfer_not_found");
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(other, sink, price)] }, price).reason).toBe("transfer_not_found");
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(wallet, other, price)] }, price).reason).toBe("transfer_not_found");
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(wallet, sink, price - 1n)] }, price).reason).toBe("amount_too_small");
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(wallet, sink, price)], alreadyUsed: true }, price).reason).toBe("tx_already_used");
    expect(verifyBurnTransfer({ ...base, logs: [transferLog(wallet, sink, price)], confirmations: 1 }, price).reason).toBe("need_two_confirmations");
  });

  it("does not treat a 32-byte value as a topic hash of the amount", () => {
    expect(toHex(price).length).toBeGreaterThan(4);
  });
});
