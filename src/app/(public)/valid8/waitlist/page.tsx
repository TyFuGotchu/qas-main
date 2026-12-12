import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WaitlistJoin } from "@/components/valid8/WaitlistJoin";
import { launchReached } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Valid8 Waitlist | Base Launch",
  description: "Get notified when Valid8 opens. The entry is a wallet address and a timestamp.",
  path: "/valid8/waitlist",
});

export default function WaitlistPage() {
  if (launchReached()) redirect("/valid8/token");
  return (
    <article className="max-w-xl space-y-3">
      <h1 className="text-[28px] font-bold text-white">Valid8 waitlist</h1>
      <p className="text-[13px] text-[#7d8590]">
        Sign with your wallet. The entry stores the wallet address and the time only. One entry per wallet. No email and no tracking.
      </p>
      <WaitlistJoin />
    </article>
  );
}
