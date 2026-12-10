import type { Metadata } from "next";
import { ClaimView } from "@/components/dropx/ClaimView";
import { DropXWalletProvider } from "@/components/dropx/WalletProvider";

export const metadata: Metadata = {
  title: "Claim your DropX link",
  description: "Open a self-destructing DropX crypto drop link on Base.",
  robots: { index: false, follow: false },
};

export default function DropXClaimPage({ params }: { params: { id: string } }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <DropXWalletProvider>
        <ClaimView id={params.id} />
      </DropXWalletProvider>
    </div>
  );
}
