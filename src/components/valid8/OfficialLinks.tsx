import { BuyVld8 } from "@/components/valid8/BuyVld8";
import { CopyButton } from "@/components/valid8/CopyButton";
import {
  FARCASTER_PROFILE_URL,
  GITHUB_REPO_URL,
  SUPPORT_EMAIL,
  VLD8_BASESCAN_URL,
  VLD8_CONTRACT,
  VLD8_MINT_URL,
  X_TRIPWIRE_URL,
  X_TYFU_URL,
  launchAt,
} from "@/config/site";

const LINKS = [
  { href: VLD8_BASESCAN_URL, label: "Basescan" },
  { href: VLD8_MINT_URL, label: "Mint Club" },
  { href: X_TYFU_URL, label: "X @tyfugotchu" },
  { href: X_TRIPWIRE_URL, label: "X @tripwirescanner" },
  { href: FARCASTER_PROFILE_URL, label: "Farcaster @tyfugotchu" },
  { href: GITHUB_REPO_URL, label: "GitHub" },
];

export function OfficialLinks() {
  return (
    <section className="qs-panel space-y-2 p-4">
      <h2 className="text-[14px] font-medium text-white">Official links</h2>
      <BuyVld8 launchAt={launchAt()} />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-white">
        <span className="break-all">{VLD8_CONTRACT}</span>
        <CopyButton value={VLD8_CONTRACT} />
      </p>
      <p className="flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
        {LINKS.map((link) => (
          <a key={link.href} className="text-[var(--qs-accent-2)]" href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ))}
        <a className="text-[var(--qs-accent-2)]" href={`mailto:${SUPPORT_EMAIL}`}>
          {SUPPORT_EMAIL}
        </a>
      </p>
    </section>
  );
}
