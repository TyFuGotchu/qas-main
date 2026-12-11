import type { Metadata } from "next";
import Link from "next/link";
import { FollowOnX } from "@/components/brand/FollowOnX";
import { X_TYFU_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Community | Quicksilver Algo",
    description: "Community is being rebuilt.",
    path: "/community",
  }),
  robots: { index: false, follow: false },
};

export default function CommunityPage() {
  return (
    <article className="max-w-xl space-y-3">
      <h1 className="text-[20px] font-semibold">Community is being rebuilt.</h1>
      <p className="text-[13px] text-[#7d8590]">The old community is paused. Tripwire and Valid8 stay open.</p>
      <p className="flex flex-wrap gap-3 text-[13px]">
        <Link className="text-[#4c8dff]" href="/tripwire">Tripwire</Link>
        <Link className="text-[#4c8dff]" href="/valid8">Valid8</Link>
      </p>
      <FollowOnX href={X_TYFU_URL} />
    </article>
  );
}
