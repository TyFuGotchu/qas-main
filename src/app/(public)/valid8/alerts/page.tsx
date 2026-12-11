import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 Alerts | Agent Status",
  description: "Status changes for Valid8 agents on Base. Public Atom feeds for score updates.",
  path: "/valid8/alerts",
});

export default function AlertsPage() {
  return (
    <article className="max-w-3xl space-y-2 text-[14px]">
      <h1 className="text-[28px] font-bold text-white">Valid8 alerts</h1>
      <p>Public changes are in <a className="text-[#4c8dff]" href="/feed.atom">the Atom feed</a>. Per-agent feeds live at <span className="font-mono text-[12px]">/feed/agents/{"{id}"}.atom</span>.</p>
      <p className="text-[13px] text-[#7d8590]">Webhook delivery is tier 2 and is listed in TODO until the dispatcher is turned on. Valid8 does not send email or SMS.</p>
    </article>
  );
}
