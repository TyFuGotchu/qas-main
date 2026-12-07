import type { TierView, WalletResponse } from "@/lib/tripwire/types";

export interface TripwireWalletState {
  address: `0x${string}` | undefined;
  isConnected: boolean;
  balanceFormatted: string;
  balanceRaw: bigint;
  decimals: number;
  tier: TierView;
  snapshot: WalletResponse | null;
  snapshotError: string | null;
  refresh: () => Promise<void>;
}
