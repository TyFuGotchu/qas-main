"use client";

import { DROPX_NOTE } from "@/lib/dropx/config";
import { DuelBuilder } from "./DuelBuilder";
import { DropCreator } from "./DropCreator";
import { JackpotBanner } from "./JackpotBanner";
import { TokenAnchor } from "./TokenAnchor";
import { DropXWalletProvider } from "./WalletProvider";

export function DropXShell() {
  return (
    <DropXWalletProvider>
      <div className="space-y-6">
        <JackpotBanner />
        <TokenAnchor />
        <DropCreator />
        <DuelBuilder />
        <p className="pt-2 font-mono text-[11px] leading-relaxed text-[#6C7484]">{DROPX_NOTE}</p>
      </div>
    </DropXWalletProvider>
  );
}
