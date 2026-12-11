"use client";

import { useEffect, useState } from "react";
import { erc20Abi, parseUnits } from "viem";
import { base } from "wagmi/chains";
import {
  useConnection,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  SUPPLY_REAPER_MIN_TOKENS,
  TRIPWIRE_BURN_ADDRESS,
  TRIPWIRE_TOKEN_ADDRESS,
} from "@/lib/tripwire/config";
import type { BurnResponse } from "@/lib/tripwire/types";
import { shortAddress } from "@/lib/tripwire/validation";
import { fetchJson } from "./api";
import { formatTokenAmount, shortTx } from "./format";
import { INPUT, LABEL, PANEL, PRIMARY, SECONDARY } from "./ui";
import type { TripwireWalletState } from "./types";

function trimAmount(value: string, decimals = 6): string {
  const [whole, fraction = ""] = value.split(".");
  const trimmed = fraction.slice(0, decimals).replace(/0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole;
}

export function BurnPanel({ wallet }: { wallet: TripwireWalletState }) {
  const [amount, setAmount] = useState("");
  const [hash, setHash] = useState<`0x${string}` | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { chainId } = useConnection();
  const { mutate: switchChain, isPending: switching } = useSwitchChain();
  const { mutateAsync: writeContractAsync, isPending: writing } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash: hash ?? undefined,
  });

  const refresh = wallet.refresh;
  const walletAddress = wallet.address;

  useEffect(() => {
    if (!isSuccess || !hash || !walletAddress) return;

    let cancelled = false;

    async function record() {
      try {
        const data = await fetchJson<BurnResponse>("/api/tripwire/burn", {
          method: "POST",
          body: JSON.stringify({ wallet: walletAddress, txHash: hash }),
        });
        if (cancelled) return;
        setNote(`Burn recorded: ${formatTokenAmount(data.amount)} $TRIPWIRE.`);
        setError(null);
        setAmount("");
        await refresh();
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Burn could not be recorded.");
      }
    }

    void record();

    return () => {
      cancelled = true;
    };
  }, [isSuccess, hash, walletAddress, refresh]);

  const burnedTokens = Number(wallet.snapshot?.burned ?? "0");
  const burnProgress = Math.min(
    100,
    Number.isFinite(burnedTokens) ? (burnedTokens / SUPPLY_REAPER_MIN_TOKENS) * 100 : 0
  );

  async function burn() {
    setError(null);
    setNote(null);

    if (!wallet.address) {
      setError("Connect a Base wallet first.");
      return;
    }

    if (chainId !== base.id) {
      switchChain({ chainId: base.id });
      return;
    }

    const trimmed = amount.trim();
    if (!trimmed) {
      setError("Enter an amount to burn.");
      return;
    }

    let value: bigint;
    try {
      value = parseUnits(trimmed, wallet.decimals);
    } catch {
      setError("That amount is not valid for this token.");
      return;
    }

    if (value <= BigInt(0)) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (value > wallet.balanceRaw) {
      setError("That is more than the connected wallet balance.");
      return;
    }

    try {
      const tx = await writeContractAsync({
        address: TRIPWIRE_TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: "transfer",
        args: [TRIPWIRE_BURN_ADDRESS, value],
      });
      setHash(tx);
      setNote("Burn submitted. Waiting for confirmation on Base.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message.split("\n")[0] : "The burn failed.";
      setError(message);
    }
  }

  const onWrongChain = wallet.isConnected && chainId !== base.id;
  const busy = writing || confirming || switching;

  return (
    <section className={`${PANEL} p-5`}>
      <p className={LABEL}>Supply reaper</p>
      <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">Burn $TRIPWIRE</h2>

      <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
        Sends the tokens to{" "}
        <span className="font-mono text-[#C9C2D6]">{shortAddress(TRIPWIRE_BURN_ADDRESS)}</span>.
        Every burn is verified on Base before it counts.
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Amount"
          inputMode="decimal"
          className={INPUT}
          aria-label="Amount of TRIPWIRE to burn"
        />
        <button
          type="button"
          className={SECONDARY}
          onClick={() => setAmount(trimAmount(wallet.balanceFormatted))}
          disabled={!wallet.isConnected || wallet.balanceRaw === BigInt(0)}
        >
          Max
        </button>
      </div>

      <button
        type="button"
        className={`${PRIMARY} mt-2 w-full`}
        onClick={() => void burn()}
        disabled={!wallet.isConnected || busy}
      >
        {onWrongChain
          ? "Switch to Base"
          : switching
            ? "Switching…"
            : writing
              ? "Confirm in wallet…"
              : confirming
                ? "Confirming on Base…"
                : `Burn to ${shortAddress(TRIPWIRE_BURN_ADDRESS)}`}
      </button>

      <div className="mt-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C2A]">
          <div className="h-full rounded-full bg-[#FB923C]" style={{ width: `${burnProgress}%` }} />
        </div>
        <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B6472]">
          {formatTokenAmount(wallet.snapshot?.burned ?? "0")} / {formatTokenAmount(SUPPLY_REAPER_MIN_TOKENS)} burned
        </p>
      </div>

      {hash ? (
        <a
          href={`https://basescan.org/tx/${hash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#A78BFA] hover:underline"
        >
          Tx {shortTx(hash)}
        </a>
      ) : null}

      {note ? <p className="mt-2 text-[11px] leading-relaxed text-[#A78BFA]">{note}</p> : null}
      {error ? <p className="mt-2 text-[11px] leading-relaxed text-[#EF4444]">{error}</p> : null}

      <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        10,000 $TRIPWIRE burned earns Supply Reaper. Burns do not break a no-sell pledge.
      </p>
    </section>
  );
}
