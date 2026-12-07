"use client";

import { useEffect, useState } from "react";
import { useAppKit } from "@reown/appkit/react";
import { useConnect, useConnection, useDisconnect } from "wagmi";
import { shortAddress } from "@/lib/tripwire/validation";
import { appKitEnabled } from "./config";

const BUTTON =
  "inline-flex h-9 items-center gap-2 rounded-[6px] border border-[#7FE7DC]/30 bg-[#101820] px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7FE7DC] transition-colors hover:border-[#7FE7DC]/60 disabled:cursor-not-allowed disabled:opacity-50";

function ConnectedChip({ address, onDisconnect }: { address: string; onDisconnect: () => void }) {
  return (
    <button
      type="button"
      onClick={onDisconnect}
      className={BUTTON}
      title={`${address} — click to disconnect`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden />
      {shortAddress(address)}
    </button>
  );
}

function AppKitConnect() {
  const { open } = useAppKit();
  const { address, isConnected } = useConnection();
  const { mutate: disconnect } = useDisconnect();

  if (isConnected && address) {
    return <ConnectedChip address={address} onDisconnect={() => disconnect()} />;
  }

  return (
    <button type="button" className={BUTTON} onClick={() => void open()}>
      Connect Base wallet
    </button>
  );
}

function InjectedConnect() {
  const { address, isConnected } = useConnection();
  const { connectors, mutateAsync, isPending, error } = useConnect();
  const { mutate: disconnect } = useDisconnect();

  if (isConnected && address) {
    return <ConnectedChip address={address} onDisconnect={() => disconnect()} />;
  }

  const connector = connectors.find((item) => item.id === "injected") ?? connectors[0];

  return (
    <div className="flex flex-col items-start gap-1 lg:items-end">
      <button
        type="button"
        className={BUTTON}
        disabled={!connector || isPending}
        onClick={() => {
          if (!connector) return;
          void mutateAsync({ connector }).catch(() => undefined);
        }}
      >
        {isPending ? "Connecting…" : connector ? "Connect Base wallet" : "No wallet found"}
      </button>
      {error ? (
        <span className="max-w-[220px] text-right text-[10px] leading-tight text-[#F87171]">
          {error.message.split("\n")[0]}
        </span>
      ) : null}
    </div>
  );
}

function AppKitConnectGate() {
  // The AppKit modal only exists in the browser, so keep its hook off the server render.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button type="button" className={BUTTON} disabled>
        Connect Base wallet
      </button>
    );
  }

  return <AppKitConnect />;
}

export function ConnectButton() {
  return appKitEnabled ? <AppKitConnectGate /> : <InjectedConnect />;
}
