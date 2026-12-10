import type { Metadata } from "next";
import { DropXShell } from "@/components/dropx/Shell";
import { DROPX_HOLDER_THRESHOLD, DROPX_PROTOCOL_FEE_BPS } from "@/lib/dropx/config";

const DESCRIPTION =
  "DropX is a self-destructing crypto drop link generator and peer-to-peer price duel protocol on Base. Lock USDC or ETH, share a link, and let the escrow settle it.";

export const metadata: Metadata = {
  title: "DropX | Self-Destructing Crypto Drops & Price Duels on Base",
  description: DESCRIPTION,
  keywords: [
    "crypto drop link",
    "Base USDC drop",
    "price challenge",
    "escrow duel",
    "$DROPX",
  ],
  alternates: { canonical: "/dropx" },
  openGraph: {
    title: "Quicksilver DropX",
    description: DESCRIPTION,
    url: "/dropx",
    type: "website",
  },
};

const FACTS = [
  `${DROPX_PROTOCOL_FEE_BPS / 100}% protocol fee, 0% for ${DROPX_HOLDER_THRESHOLD.toLocaleString("en-US")}+ $DROPX holders`,
  "Non-custodial escrow, secrets only in the link fragment",
  "Oracle-settled duels with automatic timeout refunds",
];

export default function DropXPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <header className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#C9A962]">
          Quicksilver DropX · Beta on Base
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
          Drop it. Share it.{" "}
          <span className="bg-gradient-to-r from-[#E8D5A3] via-[#C9A962] to-[#2563EB] bg-clip-text text-transparent">
            Let it self-destruct.
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#8A93A5]">
          One link drops real value to whoever acts first. One card turns a price call into a
          matched wager. Both run on non-custodial Base escrow, and every fee feeds a progressive
          jackpot that a Golden Link can pay out on any claim.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {FACTS.map((fact) => (
            <li
              key={fact}
              className="rounded-full border border-white/[0.1] bg-[#0E1218] px-3 py-1.5 text-[11px] text-[#9AA3B2]"
            >
              {fact}
            </li>
          ))}
        </ul>
      </header>

      <DropXShell />
    </div>
  );
}
