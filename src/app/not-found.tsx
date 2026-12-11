import type { Metadata } from "next";
import Link from "next/link";
import { AppFrame } from "@/components/shell/AppFrame";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Page not found | Quicksilver Algo",
    description: "This address is not a page on Quicksilver Algo.",
    path: "/404",
  }),
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <AppFrame>
      <article className="max-w-xl space-y-3">
        <h1 className="text-[20px] font-semibold">Page not found</h1>
        <p className="text-[13px] text-[#7d8590]">This address is not a page on Quicksilver Algo.</p>
        <p className="flex flex-wrap gap-3 text-[13px]">
          <Link className="text-[#4c8dff]" href="/">Home</Link>
          <Link className="text-[#4c8dff]" href="/tripwire">Tripwire</Link>
          <Link className="text-[#4c8dff]" href="/valid8">Valid8</Link>
        </p>
      </article>
    </AppFrame>
  );
}
