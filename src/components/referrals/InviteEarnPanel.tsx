import { WHOP_LINKS } from "@/lib/whop";

/** Site invite codes are off. Whop affiliates replace that program. */
export function InviteEarnPanel() {
  return (
    <p className="text-sm text-slate-400">
      <a
        href={WHOP_LINKS.affiliate}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#7FE7DC] hover:underline"
      >
        Become a Quicksilver affiliate on Whop — earn 30% recurring
      </a>
    </p>
  );
}
