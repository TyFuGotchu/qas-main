import type { Metadata } from "next";
import Link from "next/link";
import { FollowOnX } from "@/components/brand/FollowOnX";
import { TokenChip } from "@/components/valid8/TokenChip";
import { WalletPanel } from "@/components/valid8/WalletPanel";
import { TICKER_DISPLAY } from "@/config/brand";
import { TIERS } from "@/config/tiers";
import { companionAddress, launchAt, launchReached, tokenAddress, tokenPhase, X_TYFU_URL } from "@/config/site";
import { TokenProject } from "@/components/tokens/TokenProject";
import { getProjects } from "@/config/projects";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { tokenPageMetadata } from "@/lib/seo/metadata";
import { OfficialLinks } from "@/components/valid8/OfficialLinks";
import { formatLaunchEt, formatLaunchUtc } from "@/lib/valid8/format";
import { stats } from "@/lib/valid8/queries";

export const revalidate = 60;

const valid8Token = getProjects().find((project) => project.slug === "valid8");

export const metadata: Metadata = tokenPageMetadata(
  valid8Token ?? { name: "Valid8", ticker: "VLD8", chain: "Base", description: "Public validator for ERC-8004 agents on Base." },
  "/valid8/token"
);

export default async function TokenPage() {
  let live = { indexed: 0, scored: 0, healthy: 0, burned: null as string | null };
  try {
    live = await stats();
  } catch {
    live = { indexed: 0, scored: 0, healthy: 0, burned: null };
  }
  const phase = tokenPhase();
  const address = tokenAddress();
  const launch = launchAt();
  const companion = companionAddress();
  const launched = phase === "live";
  const token = getProjects().find((project) => project.slug === "valid8");
  if (!token) return null;
  return (
    <TokenProject token={token}>
    <JsonLdScript
      data={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Valid8", path: "/valid8" },
        { name: `${token.name} ($${token.ticker})`, path: "/valid8/token" },
      ])}
    />
    <div className="max-w-3xl space-y-3 text-[14px]">
      <OfficialLinks />
      {phase === "unset" || !address ? (
        <p className="qs-panel px-3 py-2">Token not launched yet. Reads and badges stay free.</p>
      ) : launched ? (
        <TokenChip address={address} />
      ) : (
        <div className="qs-panel space-y-2 px-3 py-2">
          <p>{TICKER_DISPLAY} is minted on Base. Public launch coming soon.</p>
          <p className="font-mono text-[13px] tabular-nums text-[var(--qs-muted)]">
            {formatLaunchEt(launch)}. {formatLaunchUtc(launch)}.
          </p>
          <p className="text-[13px] text-[var(--qs-muted)]">Reads and badges stay free.</p>
          <TokenChip address={address} />
        </div>
      )}
      {launchReached() ? null : (
        <p>
          <Link href="/valid8/waitlist" className="qs-link">Get notified when Valid8 opens</Link>
        </p>
      )}
      <FollowOnX href={X_TYFU_URL} />
      <p className="text-[13px] text-[var(--qs-muted)]">
        Holding {TICKER_DISPLAY} sets an API tier from the current balance. Spending is a plain transfer to the burn sink. Valid8 never asks for a token approval and never holds funds. Off-chain validation credits are not transferable and are not redeemable for cash.
      </p>
      <p className="font-mono text-[13px] tabular-nums">Burned by usage: {launched && live.burned ? `${live.burned} ${TICKER_DISPLAY}` : "—"}</p>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[13px]">
        <thead className="text-[var(--qs-muted)]">
          <tr><th className="py-1 font-medium">Tier</th><th className="font-medium">Balance</th><th className="font-medium">API</th><th className="font-medium">Free checks / day</th></tr>
        </thead>
        <tbody>
          {TIERS.map((tier) => (
            <tr key={tier.id} className="border-t border-[var(--qs-border)]">
              <td className="py-1">{tier.name}</td>
              <td className="font-mono tabular-nums">{tier.minTokens.toLocaleString("en-US")}</td>
              <td className="font-mono tabular-nums">{tier.requestsPerMinute}/min</td>
              <td className="font-mono tabular-nums">{tier.freeValidationsPerDay}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <WalletPanel />
      <p className="text-[12px] text-[var(--qs-muted)]">
        {companion ? (
          <>
            On-chain publishing: live.{" "}
            <a className="qs-link" href={`https://basescan.org/address/${companion}`}>
              Basescan
            </a>
          </>
        ) : (
          "On-chain publishing: coming soon."
        )}
      </p>
    </div>
    </TokenProject>
  );
}
