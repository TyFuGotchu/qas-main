import type { Metadata } from "next";
import { DuelView } from "@/components/dropx/DuelView";
import { DropXWalletProvider } from "@/components/dropx/WalletProvider";
import { privatePageMetadata } from "@/lib/seo/metadata";

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return privatePageMetadata({
    title: `DropX duel ${params.id}`,
    description: `DropX price challenge ${params.id} on Base.`,
    path: `/dropx/duel/${params.id}`,
  });
}

export default function DropXDuelPage({ params }: { params: { id: string } }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <DropXWalletProvider>
        <DuelView id={params.id} />
      </DropXWalletProvider>
    </div>
  );
}
