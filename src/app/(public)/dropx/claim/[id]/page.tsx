import type { Metadata } from "next";
import { ClaimView } from "@/components/dropx/ClaimView";
import { DropXWalletProvider } from "@/components/dropx/WalletProvider";
import { privatePageMetadata } from "@/lib/seo/metadata";

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return privatePageMetadata({
    title: `Claim DropX ${params.id}`,
    description: `Open DropX link ${params.id} on Base.`,
    path: `/dropx/claim/${params.id}`,
  });
}

export default function DropXClaimPage({ params }: { params: { id: string } }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <DropXWalletProvider>
        <ClaimView id={params.id} />
      </DropXWalletProvider>
    </div>
  );
}
