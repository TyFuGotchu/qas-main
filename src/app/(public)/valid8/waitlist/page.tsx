import type { Metadata } from "next";
import { WaitlistJoin } from "@/components/valid8/WaitlistJoin";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Waitlist | Valid8",
  description: "Get notified when Valid8 opens. The entry is a wallet address and a timestamp.",
  path: "/valid8/waitlist",
});

export default function WaitlistPage() {
  return (
    <article className="max-w-xl space-y-3">
      <h1 className="text-[20px] font-semibold">Get notified when Valid8 opens</h1>
      <p className="text-[13px] text-[#7d8590]">
        Sign with your wallet. The entry stores the wallet address and the time only. One entry per wallet. No email and no tracking.
      </p>
      <WaitlistJoin />
    </article>
  );
}
