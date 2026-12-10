"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPublicClient, erc20Abi, formatUnits, http } from "viem";
import { base } from "viem/chains";
import {
  DROPX_CHAIN_HEX,
  DROPX_HOLDER_THRESHOLD,
  DROPX_HOLDER_THRESHOLD_RAW,
  DROPX_RPC_URL,
  DROPX_TOKEN_ADDRESS,
  DROPX_TOKEN_DECIMALS,
} from "@/lib/dropx/config";

interface InjectedEthereum {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

interface WalletError {
  code?: number;
  message?: string;
}

function getInjected(): InjectedEthereum | null {
  if (typeof window === "undefined") return null;
  const candidate = (window as unknown as { ethereum?: InjectedEthereum }).ethereum;
  return candidate && typeof candidate.request === "function" ? candidate : null;
}

const publicClient = createPublicClient({
  chain: base,
  transport: http(DROPX_RPC_URL),
});

interface DropXWalletValue {
  address: string | null;
  balanceRaw: bigint | null;
  balance: number | null;
  balanceLabel: string;
  isHolder: boolean;
  holderThreshold: number;
  tokenConfigured: boolean;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
}

const DropXWalletContext = createContext<DropXWalletValue | null>(null);

export function DropXWalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [balanceRaw, setBalanceRaw] = useState<bigint | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadBalance = useCallback(async (account: string) => {
    if (!DROPX_TOKEN_ADDRESS) {
      setBalanceRaw(null);
      return;
    }
    try {
      const raw = await publicClient.readContract({
        address: DROPX_TOKEN_ADDRESS,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [account as `0x${string}`],
      });
      if (mounted.current) setBalanceRaw(raw);
    } catch {
      if (mounted.current) setBalanceRaw(null);
    }
  }, []);

  const ensureBase = useCallback(async (injected: InjectedEthereum) => {
    try {
      await injected.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: DROPX_CHAIN_HEX }],
      });
    } catch (cause) {
      const walletError = cause as WalletError;
      if (walletError?.code !== 4902) throw cause;
      await injected.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: DROPX_CHAIN_HEX,
            chainName: "Base",
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://mainnet.base.org"],
            blockExplorerUrls: ["https://basescan.org"],
          },
        ],
      });
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!address) return;
    await loadBalance(address);
  }, [address, loadBalance]);

  const connect = useCallback(async () => {
    setError(null);
    const injected = getInjected();
    if (!injected) {
      setError(
        "No injected EVM wallet found. Install Coinbase Wallet, Rabby, or MetaMask and reload."
      );
      return;
    }

    setConnecting(true);
    try {
      const accounts = (await injected.request({ method: "eth_requestAccounts" })) as string[];
      const next = accounts?.[0] ?? null;
      if (!next) {
        setError("The wallet returned no account.");
        return;
      }
      await ensureBase(injected);
      if (!mounted.current) return;
      setAddress(next);
      await loadBalance(next);
    } catch (cause) {
      const walletError = cause as WalletError;
      if (mounted.current) {
        setError(
          walletError?.code === 4001
            ? "Connection request rejected in the wallet."
            : walletError?.message ?? "The wallet could not connect."
        );
      }
    } finally {
      if (mounted.current) setConnecting(false);
    }
  }, [ensureBase, loadBalance]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setBalanceRaw(null);
    setError(null);
  }, []);

  // Reuse an already-authorised account and follow account switches.
  useEffect(() => {
    const injected = getInjected();
    if (!injected) return;

    let cancelled = false;
    (async () => {
      try {
        const accounts = (await injected.request({ method: "eth_accounts" })) as string[];
        if (!cancelled && accounts?.[0]) {
          setAddress(accounts[0]);
          await loadBalance(accounts[0]);
        }
      } catch {
        // A wallet that refuses eth_accounts stays disconnected.
      }
    })();

    const onAccountsChanged = (...args: unknown[]) => {
      const accounts = Array.isArray(args[0]) ? (args[0] as string[]) : [];
      if (accounts[0]) {
        setAddress(accounts[0]);
        void loadBalance(accounts[0]);
      } else {
        setAddress(null);
        setBalanceRaw(null);
      }
    };

    injected.on?.("accountsChanged", onAccountsChanged);
    return () => {
      cancelled = true;
      injected.removeListener?.("accountsChanged", onAccountsChanged);
    };
  }, [loadBalance]);

  useEffect(() => {
    if (!address) return;
    const timer = setInterval(() => void loadBalance(address), 30_000);
    return () => clearInterval(timer);
  }, [address, loadBalance]);

  const balance = useMemo(() => {
    if (balanceRaw === null) return null;
    return Number(formatUnits(balanceRaw, DROPX_TOKEN_DECIMALS));
  }, [balanceRaw]);

  const value = useMemo<DropXWalletValue>(
    () => ({
      address,
      balanceRaw,
      balance,
      balanceLabel:
        balance === null
          ? DROPX_TOKEN_ADDRESS
            ? "—"
            : "Pre-launch"
          : balance.toLocaleString("en-US", { maximumFractionDigits: 2 }),
      isHolder: balanceRaw !== null && balanceRaw >= DROPX_HOLDER_THRESHOLD_RAW,
      holderThreshold: DROPX_HOLDER_THRESHOLD,
      tokenConfigured: Boolean(DROPX_TOKEN_ADDRESS),
      connecting,
      error,
      connect,
      disconnect,
      refresh,
    }),
    [address, balance, balanceRaw, connect, connecting, disconnect, error, refresh]
  );

  return (
    <DropXWalletContext.Provider value={value}>{children}</DropXWalletContext.Provider>
  );
}

export function useDropXWallet(): DropXWalletValue {
  const value = useContext(DropXWalletContext);
  if (!value) {
    throw new Error("useDropXWallet must be used inside DropXWalletProvider");
  }
  return value;
}
