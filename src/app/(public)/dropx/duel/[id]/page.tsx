import type { Metadata } from "next";
import { DuelView } from "@/components/dropx/DuelView";
import { DropXWalletProvider } from "@/components/dropx/WalletProvider";

export const metadata: Metadata = {
  title: "DropX challenge duel",
  description: "Accept and match a DropX price challenge on Base.",
  robots: { index: false, follow: false },
};

export default function DropXDuelPage({ params }: { params: { id: string } }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <DropXWalletProvider>
        <DuelView id={params.id} />
      </DropXWalletProvider>
    </div>
  );
}
