"use client";

import { useCallback, useEffect, useState } from "react";
import type { ScanResult, WalletResponse } from "@/lib/tripwire/types";
import { BadgesPanel } from "./BadgesPanel";
import { BurnPanel } from "./BurnPanel";
import { ClaimPanel } from "./ClaimPanel";
import { GatedPanels } from "./GatedPanels";
import { PresetVault } from "./PresetVault";
import { RankCard } from "./RankCard";
import { RankProgress } from "./RankProgress";
import { Roadmap } from "./Roadmap";
import { Scanner } from "./Scanner";
import { SectorGrid } from "./SectorGrid";
import { StatusFeed } from "./StatusFeed";
import { TierPanel } from "./TierPanel";
import { TokenBar } from "./TokenBar";
import { WeeklyDrop } from "./WeeklyDrop";
import { fetchJson } from "./api";
import type { TripwireWalletState } from "./types";
import { TripwireWalletProvider } from "./wallet/provider";
import { useTripwireWallet } from "./wallet/useTripwireWallet";

export function TripwireTerminal() {
  return (
    <TripwireWalletProvider>
      <TerminalBody />
    </TripwireWalletProvider>
  );
}

function TerminalBody() {
  const { address, isConnected, balanceFormatted, balanceRaw, decimals, tier } =
    useTripwireWallet();

  const [snapshot, setSnapshot] = useState<WalletResponse | null>(null);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);
  const [scan, setScan] = useState<ScanResult | null>(null);

  const refresh = useCallback(async () => {
    if (!address) {
      setSnapshot(null);
      setSnapshotError(null);
      return;
    }

    try {
      const data = await fetchJson<WalletResponse>(
        `/api/tripwire/wallet?address=${address}`
      );
      setSnapshot(data);
      setSnapshotError(data.error ?? null);
    } catch (cause) {
      setSnapshotError(
        cause instanceof Error ? cause.message : "Wallet data is unavailable."
      );
    }
  }, [address]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!address) return;
    const timer = setInterval(() => void refresh(), 60_000);
    return () => clearInterval(timer);
  }, [address, refresh]);

  const wallet: TripwireWalletState = {
    address,
    isConnected,
    balanceFormatted,
    balanceRaw,
    decimals,
    tier,
    snapshot,
    snapshotError,
    refresh,
  };

  return (
    <div className="space-y-6">
      <TokenBar />
      <StatusFeed />
      <SectorGrid wallet={wallet} />
      <RankProgress wallet={wallet} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <Scanner wallet={wallet} scan={scan} onScan={setScan} />
        </div>
        <div className="space-y-6 lg:col-span-5 xl:col-span-4">
          <TierPanel wallet={wallet} />
          <BurnPanel wallet={wallet} />
        </div>
      </div>

      <ClaimPanel wallet={wallet} />
      <RankCard wallet={wallet} />
      <BadgesPanel wallet={wallet} />
      <WeeklyDrop wallet={wallet} />
      <PresetVault wallet={wallet} />
      <GatedPanels wallet={wallet} scan={scan} />
      <Roadmap />
    </div>
  );
}
