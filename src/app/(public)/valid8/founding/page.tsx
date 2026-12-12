import type { Metadata } from "next";
import Link from "next/link";
import { foundingWindow, launchAt, launchReached } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatLaunchEt, formatLaunchUtc, ago } from "@/lib/valid8/format";
import { database } from "@/lib/valid8/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Founding Validators | Valid8",
  description: "ERC-8004 agents checked during the Valid8 founding window on Base. Status only.",
  path: "/valid8/founding",
});

export default async function FoundingPage() {
  const db = await database();
  const rows = await db.execute(
    "SELECT agent_id, name, founding_rank, founding_at FROM agents WHERE founding = 1 ORDER BY founding_rank ASC LIMIT 200"
  );
  const window = foundingWindow();
  const launch = launchAt();
  const before = window.startsAt != null && Date.now() < window.startsAt;
  return (
    <div>
      <h1 className="text-[28px] font-bold text-white">Founding Validators</h1>
      <p className="mt-1 max-w-2xl text-[13px] text-[#7d8590]">
        During the 48 hours after launch, an agent owner can request a validation and keep the founding mark. No token is required. The mark is a public status. It is not a payout.
      </p>
      <p className="mt-2 font-mono text-[13px] tabular-nums">
        {rows.rows.length.toLocaleString("en-US")} founding agents.
        {before
          ? ` Founding Validator window opens ${formatLaunchEt(launch)} and runs 48 hours. ${formatLaunchUtc(launch)}.`
          : window.open && window.endsAt
            ? ` Founding Validator window is open until ${formatLaunchEt(new Date(window.endsAt).toISOString())}.`
            : " Founding Validator window is closed."}
      </p>
      {before && !launchReached() && (
        <p className="mt-2 text-[13px]">
          <Link href="/valid8/waitlist" className="text-[#4c8dff]">Get notified when Valid8 opens</Link>
        </p>
      )}
      <ul className="mt-3 divide-y divide-[#1b222c] rounded border border-[#1b222c]">
        {rows.rows.length === 0 && <li className="px-3 py-4 text-[13px] text-[#7d8590]">None yet.</li>}
        {rows.rows.map((row) => (
          <li key={String(row.agent_id)} className="flex items-center justify-between px-3 py-2 text-[13px]">
            <Link className="text-[#4c8dff]" href={`/valid8/agents/${row.agent_id}`}>
              <span className="font-mono tabular-nums text-[#7d8590]">#{String(row.founding_rank ?? "—")}</span> {String(row.name || `Agent ${row.agent_id}`)}
            </Link>
            <span className="font-mono tabular-nums text-[#7d8590]">{ago(row.founding_at == null ? null : Number(row.founding_at))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
