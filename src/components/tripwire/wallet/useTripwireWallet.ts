"use client";

import { erc20Abi, formatUnits } from "viem";
import { useConnection, useReadContract } from "wagmi";
import { TRIPWIRE_TOKEN_ADDRESS, tierForBalance } from "@/lib/tripwire/config";

export function useTripwireWallet() {
  const { address, isConnected } = useConnection();

  const { data: rawBalance, isLoading } = useReadContract({
    address: TRIPWIRE_TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address),
      refetchInterval: 20_000,
    },
  });

  const { data: decimalsRaw } = useReadContract({
    address: TRIPWIRE_TOKEN_ADDRESS,
    abi: erc20Abi,
    functionName: "decimals",
  });

  const decimals = typeof decimalsRaw === "number" ? decimalsRaw : 18;
  const balanceRaw = typeof rawBalance === "bigint" ? rawBalance : BigInt(0);
  const balanceFormatted = formatUnits(balanceRaw, decimals);
  const tier = tierForBalance(Number(balanceFormatted));

  return {
    address,
    isConnected,
    balanceRaw,
    balanceFormatted,
    decimals,
    tier,
    isLoading,
  };
}
