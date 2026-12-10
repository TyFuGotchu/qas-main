"use client";

import {
  DROPX_BASESCAN_TOKEN_URL,
  DROPX_CLANKER_URL,
  DROPX_HOLDER_PERKS,
  DROPX_TOKEN_ADDRESS,
  DROPX_VIEW_MODE,
} from "@/lib/dropx/config";
import { shortAddress } from "@/lib/dropx/format";
import { CopyButton, Label, StatusPill, dropxBtn, dropxBtnGhost } from "./ui";
import { useDropXWallet } from "./WalletProvider";

export function TokenAnchor() {
  const wallet = useDropXWallet();
  const configured = Boolean(DROPX_TOKEN_ADDRESS);

  return (
    <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-2xl border border-white/[0.08] bg-[#0E1218] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A962]/40 bg-[#C9A962]/10 font-mono text-xs text-[#E8D5A3]">
              DX
            </span>
            <div>
              <p className="text-sm font-semibold text-[#F3F5F7]">$DROPX · Base</p>
              <Label>Utility token · chain 8453</Label>
            </div>
          </div>
          <StatusPill tone={DROPX_VIEW_MODE === "contract" ? "green" : "gold"}>
            {DROPX_VIEW_MODE === "contract" ? "Escrow configured" : "Preview mode"}
          </StatusPill>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/[0.1] bg-[#07080C] px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A93A5]">
              CA
            </span>
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#E8D5A3]">
              {configured ? DROPX_TOKEN_ADDRESS : "Awaiting NEXT_PUBLIC_DROPX_CONTRACT"}
            </code>
            <CopyButton
              value={configured ? (DROPX_TOKEN_ADDRESS as string) : ""}
              label="Copy"
              copiedLabel="Copied"
              disabled={!configured}
              className="h-8 px-3 text-xs"
            />
          </div>
          <a
            href={DROPX_CLANKER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={dropxBtn}
          >
            Buy $DROPX on Clanker
          </a>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#8A93A5]">
          <a
            href={DROPX_BASESCAN_TOKEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/20 underline-offset-4 transition hover:text-[#E8D5A3]"
          >
            BaseScan token page
          </a>
          <span aria-hidden>·</span>
          <span>2% protocol fee feeds the progressive jackpot</span>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#0E1218] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label>Wallet · Holder Pro Perks</Label>
          {wallet.isHolder ? (
            <StatusPill tone="gold">Holder Pro unlocked</StatusPill>
          ) : (
            <StatusPill>
              {wallet.balance === null
                ? "Not connected"
                : `${wallet.holderThreshold.toLocaleString("en-US")} required`}
            </StatusPill>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#07080C] px-3 py-3">
          <div>
            <Label>Connected wallet</Label>
            <p className="font-mono text-sm text-[#F3F5F7]">
              {wallet.address ? shortAddress(wallet.address, 5) : "No wallet connected"}
            </p>
          </div>
          <div className="text-right">
            <Label>$DROPX balance</Label>
            <p className="font-mono text-sm text-[#E8D5A3]">{wallet.balanceLabel}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {wallet.address ? (
            <button type="button" onClick={wallet.disconnect} className={dropxBtnGhost}>
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void wallet.connect()}
              disabled={wallet.connecting}
              className={dropxBtn}
            >
              {wallet.connecting ? "Connecting…" : "Connect wallet"}
            </button>
          )}
          <button
            type="button"
            onClick={() => void wallet.refresh()}
            disabled={!wallet.address}
            className={dropxBtnGhost}
          >
            Refresh balance
          </button>
        </div>

        {wallet.error ? (
          <p className="mt-3 text-xs leading-relaxed text-rose-300">{wallet.error}</p>
        ) : null}

        <ul className="mt-4 space-y-1.5">
          {DROPX_HOLDER_PERKS.map((perk) => (
            <li key={perk} className="flex gap-2 text-xs leading-relaxed text-[#8A93A5]">
              <span
                className={wallet.isHolder ? "text-[#E8D5A3]" : "text-[#4C5566]"}
                aria-hidden
              >
                ◆
              </span>
              <span className={wallet.isHolder ? "text-[#C9C2D6]" : undefined}>{perk}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
