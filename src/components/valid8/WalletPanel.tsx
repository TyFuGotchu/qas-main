"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createConfig, http, useAccount, useConnect, useDisconnect, useSignMessage, WagmiProvider } from "wagmi";
import { base } from "wagmi/chains";
import { coinbaseWallet } from "wagmi/connectors/coinbaseWallet";
import { injected } from "wagmi/connectors/injected";

const queryClient = new QueryClient();
const config = createConfig({
  chains: [base],
  connectors: [injected(), coinbaseWallet({ appName: "Valid8" })],
  transports: { [base.id]: http("https://mainnet.base.org") },
  ssr: true,
});

export function WalletPanel({ onSignedIn }: { onSignedIn?: () => Promise<void> | void }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Panel onSignedIn={onSignedIn} />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

function Panel({ onSignedIn }: { onSignedIn?: () => Promise<void> | void }) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const [note, setNote] = useState("Connect to see your tier. Valid8 will not ask for a token approval.");
  const [me, setMe] = useState<string>("");

  async function signIn() {
    if (!address) return;
    const nonceRes = await fetch("/api/v1/session/nonce", {
      method: "POST",
      headers: { "content-type": "application/json", "x-valid8-csrf": "1" },
      body: JSON.stringify({ address }),
    });
    const nonceBody = (await nonceRes.json()) as { message?: string; error?: { message: string } };
    if (!nonceRes.ok || !nonceBody.message) {
      setNote(nonceBody.error?.message || "Could not start sign-in");
      return;
    }
    const signature = await signMessageAsync({ message: nonceBody.message });
    const verify = await fetch("/api/v1/session/verify", {
      method: "POST",
      headers: { "content-type": "application/json", "x-valid8-csrf": "1" },
      body: JSON.stringify({ address, signature, message: nonceBody.message }),
    });
    const verified = (await verify.json()) as { error?: { message: string } };
    if (!verify.ok) {
      setNote(verified.error?.message || "Sign-in failed");
      return;
    }
    if (onSignedIn) {
      await onSignedIn();
      return;
    }
    const meRes = await fetch("/api/v1/me");
    const body = (await meRes.json()) as { tier?: string; note?: string };
    setMe(body.tier ? `Tier: ${body.tier}` : "");
    setNote(body.note || "Signed in.");
  }

  return (
    <section className="rounded border border-[#1b222c] bg-[#0d1117] p-3 text-[13px]">
      <h2 className="font-medium">Wallet</h2>
      {!isConnected && (
        <div className="mt-2 flex flex-wrap gap-2">
          {connectors.map((connector) => (
            <button key={connector.uid} type="button" disabled={isPending} className="rounded border border-[#1b222c] px-2 py-1" onClick={() => connect({ connector })}>
              {connector.name === "Injected" ? "Browser wallet" : connector.name}
            </button>
          ))}
        </div>
      )}
      {isConnected && address && (
        <div className="mt-2 space-y-2">
          <p className="break-all font-mono text-[12px]">{address}</p>
          <button type="button" className="rounded bg-[#4c8dff] px-2 py-1 text-[#07090c]" onClick={() => void signIn()}>Sign in</button>
          <button type="button" className="ml-2 rounded border border-[#1b222c] px-2 py-1" onClick={() => disconnect()}>Disconnect</button>
        </div>
      )}
      {me && <p className="mt-2 font-mono">{me}</p>}
      <p className="mt-2 text-[12px] text-[#7d8590]">{note}</p>
    </section>
  );
}
