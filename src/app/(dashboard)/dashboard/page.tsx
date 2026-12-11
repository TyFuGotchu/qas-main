import type { Metadata } from "next";
import { getFreshSession } from "@/lib/access-control";
import Link from "next/link";
import { InviteEarnPanel } from "@/components/referrals/InviteEarnPanel";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { ACCESS_PRICE } from "@/lib/site-ia";
import { SUPPORT_EMAIL } from "@/lib/support";
import { QUANT_PROTOCOL } from "@/lib/trading-bots";
import { WHOP_LINKS } from "@/lib/whop";

export const metadata: Metadata = privatePageMetadata({
  title: "Your TradeLocker bot | Quicksilver",
  description: "Your Quicksilver Quant Protocol bot on TradeLocker.",
  path: "/dashboard",
});

export default async function DashboardPage() {
  const user = await getFreshSession();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-400/80">
          Quicksilver Quant Protocol
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-100">
          Your TradeLocker bot
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Welcome back, {user?.name ?? user?.email}. Quant Protocol is {ACCESS_PRICE} per month on Whop.
        </p>
        <p className="mt-3 text-sm text-slate-300">
          <a
            href={WHOP_LINKS.store}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7FE7DC] hover:underline"
          >
            Members: access everything in Whop
          </a>
        </p>
      </div>

      <section className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
        <h2 className="text-xl font-semibold text-slate-100">{QUANT_PROTOCOL.name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {QUANT_PROTOCOL.description} More bots are being built and will be included for
          the same subscribers.
        </p>
        <Link
          href={QUANT_PROTOCOL.dashboardPath}
          className="mt-5 inline-flex h-11 items-center rounded-[6px] border border-white/[0.12] px-5 text-sm text-[#7FE7DC] hover:border-[#7FE7DC]/40"
        >
          Open the bot
        </Link>
      </section>

      <InviteEarnPanel />

      <p className="text-sm text-slate-500">
        Billing questions: {SUPPORT_EMAIL}.{" "}
        <Link href="/pricing" className="text-[#7FE7DC] hover:underline">
          Pricing
        </Link>
        {" · "}
        <Link href="/support" className="text-[#7FE7DC] hover:underline">
          Support
        </Link>
      </p>
    </div>
  );
}
