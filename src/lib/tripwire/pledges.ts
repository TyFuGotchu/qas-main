import { fetchOutboundTokenTransfers } from "./basescan";
import { TRIPWIRE_TOKEN_ADDRESS } from "./config";
import { awardBadge, getActivePledge, listBadges, updatePledge } from "./db";
import type { EarnedBadge, PledgeView } from "./types";

export type PledgeOutcome =
  | "none"
  | "active"
  | "completed"
  | "broken"
  | "matured-unverified";

export interface PledgeCheckResult {
  outcome: PledgeOutcome;
  pledge: PledgeView | null;
  badges: EarnedBadge[];
  message: string;
}

const UNAVAILABLE =
  "BaseScan did not return transfer history, so an outbound sell cannot be ruled out. Add BASESCAN_API_KEY and verify again.";

export async function verifyPledge(wallet: string): Promise<PledgeCheckResult> {
  const active = await getActivePledge(wallet);

  if (!active) {
    return {
      outcome: "none",
      pledge: null,
      badges: [],
      message: "No active pledge on this wallet.",
    };
  }

  const now = Date.now();
  const matured = now >= new Date(active.endsAt).getTime();

  const outbound = await fetchOutboundTokenTransfers(
    wallet,
    new Date(active.startedAt).getTime()
  ).catch(() => ({ available: false, transfers: [] }));

  if (outbound.available && outbound.transfers.length > 0) {
    const first = outbound.transfers[0];
    const broken = await updatePledge(active.id, {
      status: "BROKEN",
      brokenAt: new Date(),
      brokenTxHash: first.hash,
      brokenReason: `Outbound $TRIPWIRE transfer to ${first.to} after the pledge started.`,
      lastCheckedAt: new Date(),
    });
    return {
      outcome: "broken",
      pledge: broken,
      badges: await listBadges(wallet),
      message: "Pledge broken. $TRIPWIRE left the wallet after the pledge started.",
    };
  }

  if (!outbound.available) {
    const badgeRows = await listBadges(wallet);
    return {
      outcome: matured ? "matured-unverified" : "active",
      pledge: active,
      badges: badgeRows,
      message: matured ? UNAVAILABLE : `Pledge is live. ${UNAVAILABLE}`,
    };
  }

  if (matured) {
    const completed = await updatePledge(active.id, {
      status: "COMPLETED",
      completedAt: new Date(),
      lastCheckedAt: new Date(),
    });
    await awardBadge(wallet, "iron-hands", {
      pledgeId: active.id,
      durationDays: active.durationDays,
      token: TRIPWIRE_TOKEN_ADDRESS,
    });
    return {
      outcome: "completed",
      pledge: completed,
      badges: await listBadges(wallet),
      message: "Pledge complete. Iron Hands badge earned.",
    };
  }

  const refreshed = await updatePledge(active.id, { lastCheckedAt: new Date() });
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(refreshed.endsAt).getTime() - now) / (24 * 60 * 60 * 1000))
  );

  return {
    outcome: "active",
    pledge: refreshed,
    badges: await listBadges(wallet),
    message: `No outbound transfer found. ${daysLeft} day${daysLeft === 1 ? "" : "s"} left on the pledge.`,
  };
}
