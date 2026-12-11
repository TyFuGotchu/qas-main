import { CopyButton } from "@/components/valid8/CopyButton";

export function TokenChip({ address }: { address: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px]">
      <span className="break-all">{address}</span>
      <CopyButton value={address} />
      <a className="text-[#4c8dff]" href={`https://basescan.org/token/${address}`}>
        Basescan
      </a>
      <a className="text-[#4c8dff]" href="https://mint.club/token/base/VLD8">
        Mint Club
      </a>
    </p>
  );
}
