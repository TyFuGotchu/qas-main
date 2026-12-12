"use client";

import { useEffect, useState } from "react";
import { VLD8_CONTRACT, VLD8_MINT_URL } from "@/config/site";

const HOW_TO_BUY = `Connect a Base wallet, have USDC on Base, buy on Mint Club. Contract: ${VLD8_CONTRACT}`;

/** Large buy CTA. Renders only after LAUNCH_AT. Hidden before that instant. */
export function BuyVld8({ launchAt, className }: { launchAt: string; className?: string }) {
  const target = Date.parse(launchAt);
  const [live, setLive] = useState(() => Number.isFinite(target) && Date.now() >= target);

  useEffect(() => {
    if (live || !Number.isFinite(target)) return;
    const tick = () => {
      if (Date.now() >= target) setLive(true);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [live, target]);

  if (!live) return null;

  return (
    <div className={className ?? "flex w-full flex-col items-stretch gap-2"}>
      <a
        href={VLD8_MINT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[56px] w-full items-center justify-center self-stretch whitespace-nowrap rounded-[10px] bg-[#4c8dff] px-5 text-[16px] font-bold text-[#07090c] hover:bg-[#6aa2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c8dff] sm:w-auto sm:min-w-[220px] sm:self-start sm:px-8"
      >
        Buy $VLD8
      </a>
      <p className="text-[13px] leading-snug text-[var(--qs-muted)]">
        <span className="font-semibold text-white">How to buy: </span>
        {HOW_TO_BUY}
      </p>
    </div>
  );
}
