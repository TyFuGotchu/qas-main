"use client";

import { useState } from "react";
import { encodeFunctionData } from "viem";

const transferAbi = [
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

type Props = {
  agentId: number;
  tokenLive?: boolean;
  tokenAddress?: string;
  sink?: string;
  burnTokens?: number;
};

export function RequestValidation({ agentId, tokenLive = false, tokenAddress = "", sink = "", burnTokens = 100 }: Props) {
  const [message, setMessage] = useState(
    tokenLive
      ? `Sign in, then send ${burnTokens} VLD8 to the burn sink. Valid8 never asks for a token approval.`
      : "Token not launched yet. A fresh check still runs from the public rate limit."
  );
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    setMessage("Checking…");
    try {
      if (tokenLive) {
        const burned = await burnThenConfirm();
        if (!burned) return;
      }
      const response = await fetch("/api/v1/validations", {
        method: "POST",
        headers: { "content-type": "application/json", "x-valid8-csrf": "1" },
        body: JSON.stringify({ agentId }),
      });
      const body = (await response.json()) as { fresh?: boolean; queued?: boolean; score?: number | null; error?: { message: string } };
      if (!response.ok) {
        setMessage(body.error?.message || "Request failed");
      } else if (body.queued) {
        setMessage("Queued for the worker. The last result stays up until the new check finishes.");
      } else if (body.fresh === false) {
        setMessage(`Cached result. Score ${body.score ?? "—"}. A new probe is limited to once every 10 minutes.`);
      } else {
        setMessage(`Fresh check recorded. Score ${body.score ?? "—"}.`);
      }
    } catch {
      setMessage("The check did not finish. It was queued for the worker.");
    } finally {
      setPending(false);
    }
  }

  async function burnThenConfirm(): Promise<boolean> {
    const provider = (window as unknown as { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum;
    if (!provider || !/^0x[0-9a-fA-F]{40}$/.test(tokenAddress) || !/^0x[0-9a-fA-F]{40}$/.test(sink)) {
      setMessage("Connect an injected wallet. The burn sink is not configured.");
      setPending(false);
      return false;
    }
    const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
    const from = accounts[0];
    const data = encodeFunctionData({
      abi: transferAbi,
      functionName: "transfer",
      args: [sink as `0x${string}`, BigInt(burnTokens) * 10n ** 18n],
    });
    const txHash = (await provider.request({
      method: "eth_sendTransaction",
      params: [{ from, to: tokenAddress, data, value: "0x0" }],
    })) as string;
    setMessage("Transfer sent. Waiting for the site to confirm it.");
    const response = await fetch("/api/v1/burns/confirm", {
      method: "POST",
      headers: { "content-type": "application/json", "x-valid8-csrf": "1" },
      body: JSON.stringify({ txHash, agentId }),
    });
    const body = (await response.json()) as { error?: { message: string } };
    if (!response.ok) {
      setMessage(body.error?.message || "The transfer was not credited.");
      setPending(false);
      return false;
    }
    return true;
  }

  return (
    <section className="rounded border border-[#1b222c] bg-[#0d1117] p-3">
      <h2 className="text-[14px] font-medium">Request a fresh validation</h2>
      <button type="button" disabled={pending} onClick={() => void run()} className="mt-2 rounded bg-[#4c8dff] px-3 py-1.5 text-[13px] text-[#07090c] disabled:opacity-60">
        {pending ? "Running" : tokenLive ? `Burn ${burnTokens} and check` : "Run check"}
      </button>
      <p className="mt-2 text-[12px] text-[#7d8590]">{message}</p>
    </section>
  );
}
