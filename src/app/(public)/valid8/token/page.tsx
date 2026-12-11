import type { Metadata } from "next";
import Link from "next/link";
import { FollowOnX } from "@/components/brand/FollowOnX";
import { TokenChip } from "@/components/valid8/TokenChip";
import { WalletPanel } from "@/components/valid8/WalletPanel";
import { TICKER_DISPLAY } from "@/config/brand";
import { TIERS } from "@/config/tiers";
import { companionAddress, launchAt, tokenAddress, tokenPhase, X_TYFU_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatLaunchEt, formatLaunchUtc } from "@/lib/valid8/format";
import { stats } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: `${TICKER_DISPLAY} | Valid8`,
  description: "VLD8 is access, burn, and status for the Valid8 API. It is not a claim on revenue.",
  path: "/valid8/token",
});

export default async function TokenPage() {
  const live = await stats();
  const phase = tokenPhase();
  const address = tokenAddress();
  const launch = launchAt();
  const companion = companionAddress();
  const launched = phase === "live";
  return (
    <article className="max-w-3xl space-y-3 text-[14px]">
      <h1 className="text-[20px] font-semibold">{TICKER_DISPLAY}</h1>
      {phase === "unset" || !address ? (
        <p className="rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">Token not launched yet. Reads and badges stay free.</p>
      ) : launched ? (
        <TokenChip address={address} />
      ) : (
        <div className="space-y-2 rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">
          <p>{TICKER_DISPLAY} is minted on Base. Public launch coming soon.</p>
          <p className="font-mono text-[13px] tabular-nums text-[#7d8590]">
            {formatLaunchEt(launch)}. {formatLaunchUtc(launch)}.
          </p>
          <p className="text-[13px] text-[#7d8590]">Reads and badges stay free.</p>
          <TokenChip address={address} />
        </div>
      )}
      {phase !== "live" && (
        <p>
          <Link href="/valid8/waitlist" className="text-[#4c8dff]">Get notified when Valid8 opens</Link>
        </p>
      )}
      <FollowOnX href={X_TYFU_URL} />
      <p className="text-[13px] text-[#7d8590]">
        Holding {TICKER_DISPLAY} sets an API tier from the current balance. Spending is a plain transfer to the burn sink. Valid8 never asks for a token approval and never holds funds. Off-chain validation credits are not transferable and are not redeemable for cash.
      </p>
      <p className="font-mono text-[13px] tabular-nums">Burned by usage: {launched && live.burned ? `${live.burned} ${TICKER_DISPLAY}` : "—"}</p>
      <table className="w-full text-left text-[13px]">
        <thead className="text-[#7d8590]">
          <tr><th className="py-1 font-medium">Tier</th><th className="font-medium">Balance</th><th className="font-medium">API</th><th className="font-medium">Free checks / day</th></tr>
        </thead>
        <tbody>
          {TIERS.map((tier) => (
            <tr key={tier.id} className="border-t border-[#1b222c]">
              <td className="py-1">{tier.name}</td>
              <td className="font-mono tabular-nums">{tier.minTokens.toLocaleString("en-US")}</td>
              <td className="font-mono tabular-nums">{tier.requestsPerMinute}/min</td>
              <td className="font-mono tabular-nums">{tier.freeValidationsPerDay}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <WalletPanel />
      <p className="text-[12px] text-[#7d8590]">
        {companion ? (
          <>
            On-chain publishing: live.{" "}
            <a className="text-[#4c8dff]" href={`https://basescan.org/address/${companion}`}>
              Basescan
            </a>
          </>
        ) : (
          "On-chain publishing: coming soon."
        )}
      </p>
    </article>
  );
}
