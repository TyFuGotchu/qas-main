"use client";

import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { createAppKit } from "@reown/appkit/react";
import { base as appKitBase } from "@reown/appkit/networks";
import { createConfig, http } from "wagmi";
import { base } from "wagmi/chains";
import { injected } from "wagmi/connectors/injected";
import { TRIPWIRE_SITE_URL, WALLETCONNECT_PROJECT_ID } from "@/lib/tripwire/config";

/** AppKit (Reown) is used when a project id is configured. Otherwise injected wallets still work. */
export const appKitEnabled = WALLETCONNECT_PROJECT_ID.length > 0;

const metadata = {
  name: "Tripwire Terminal",
  description: "Scan Base tokens, pledge not to sell, and burn $TRIPWIRE.",
  url: TRIPWIRE_SITE_URL,
  icons: [`${TRIPWIRE_SITE_URL}/icon.png`],
};

const appKitAdapter = appKitEnabled
  ? new WagmiAdapter({
      networks: [appKitBase],
      projectId: WALLETCONNECT_PROJECT_ID,
      ssr: true,
    })
  : null;

const fallbackConfig = createConfig({
  chains: [base],
  connectors: [injected()],
  transports: { [base.id]: http() },
  ssr: true,
});

export const wagmiConfig = appKitAdapter ? appKitAdapter.wagmiConfig : fallbackConfig;

if (appKitEnabled && appKitAdapter && typeof window !== "undefined") {
  try {
    createAppKit({
      adapters: [appKitAdapter],
      networks: [appKitBase],
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata,
      themeMode: "dark",
      themeVariables: { "--w3m-font-family": "Inter, ui-sans-serif, system-ui, sans-serif" },
    });
  } catch (error) {
    console.error("[tripwire] AppKit initialization failed:", error);
  }
}
