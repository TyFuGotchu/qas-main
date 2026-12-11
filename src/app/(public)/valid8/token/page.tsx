import type { Metadata } from "next";
import { TICKER_DISPLAY } from "@/config/brand";
import { LAUNCH_AT, TOKEN_ADDRESS, tokenLaunched } from "@/config/site";
import { TIERS } from "@/config/tiers";
import { pageMetadata } from "@/lib/seo/metadata";
import { stats } from "@/lib/valid8/queries";
import { WalletPanel } from "@/components/valid8/WalletPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: `${TICKER_DISPLAY} | Valid8`,
  description: "VLD8 is access, burn, and status for the Valid8 API. It is not a claim on revenue.",
  path: "/valid8/token",
});

export default async function TokenPage() {
  const live = await stats();
  return (
    <article className="max-w-3xl space-y-3 text-[14px]">
      <h1 className="text-[20px] font-semibold">{TICKER_DISPLAY}</h1>
      {tokenLaunched() ? (
        <p className="font-mono text-[13px] break-all">Token {TOKEN_ADDRESS}</p>
      ) : (
        <p className="rounded border border-[#1b222c] bg-[#0d1117] px-3 py-2">Token not launched yet. Reads and badges stay free. {LAUNCH_AT ? `Planned launch ${LAUNCH_AT}.` : ""}</p>
      )}
      <p className="text-[13px] text-[#7d8590]">
        Holding {TICKER_DISPLAY} sets an API tier from the current balance. Spending is a plain transfer to the burn sink. Valid8 never asks for a token approval and never holds funds. Off-chain validation credits are not transferable and are not redeemable for cash.
      </p>
      <p className="font-mono text-[13px] tabular-nums">Burned by usage: {tokenLaunched() && live.burned ? `${live.burned} ${TICKER_DISPLAY}` : "—"}</p>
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
      <p className="text-[12px] text-[#7d8590]">On-chain publishing: pending contract deployment until COMPANION_ADDRESS is set.</p>
    </article>
  );
}
