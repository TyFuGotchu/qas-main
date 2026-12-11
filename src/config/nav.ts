import { WHOP_LINKS } from "@/lib/whop";
import { BOT_PATH } from "@/lib/seo/public-paths";
import { FEATURE_AFFILIATES, FEATURE_DROPX, COMMUNITY_URL, tokenPhase } from "@/config/site";

export interface NavLink {
  href: string;
  label: string;
  external?: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  ticker?: string;
  status?: "live" | "soon" | "minted";
  children?: NavLink[];
  external?: boolean;
}

export const VALID8_LINKS: NavLink[] = [
  { href: "/valid8", label: "Overview" },
  { href: "/valid8/agents", label: "Agents" },
  { href: "/valid8/leaderboard", label: "Leaderboard" },
  { href: "/valid8/founding", label: "Founding" },
  { href: "/valid8/methodology", label: "Methodology" },
  { href: "/valid8/docs", label: "API docs" },
  { href: "/valid8/mcp", label: "MCP" },
  { href: "/valid8/token", label: "Token" },
];

/** Same list on every page. Flags remove items. They are not swapped per route. */
export function getNav(): { projects: NavItem[]; bot: NavItem; academy: NavItem; extras: NavItem[] } {
  const projects: NavItem[] = [
    { id: "home", label: "Home", href: "/" },
    { id: "tripwire", label: "Tripwire", href: "/tripwire", ticker: "$TRIPWIRE", status: "live" },
    {
      id: "valid8",
      label: "Valid8",
      href: "/valid8",
      ticker: "$VLD8",
      status: tokenPhase() === "live" ? "live" : tokenPhase() === "minted" ? "minted" : "soon",
      children: VALID8_LINKS,
    },
  ];
  if (FEATURE_DROPX) {
    projects.push({ id: "dropx", label: "DropX", href: "/dropx", ticker: "$DROPX", status: "soon" });
  }
  return {
    projects,
    bot: {
      id: "tradelocker",
      label: "TradeLocker Bot",
      children: [
        { href: BOT_PATH, label: "Bot" },
        { href: "/pricing", label: "Pricing" },
        { href: WHOP_LINKS.store, label: "Whop member access", external: true },
      ],
    },
    academy: { id: "academy", label: "Academy", href: "/academy" },
    extras: [
      ...(COMMUNITY_URL ? [{ id: "community", label: "Community", href: COMMUNITY_URL, external: true }] : []),
      ...(FEATURE_AFFILIATES ? [{ id: "affiliates", label: "Affiliates", href: "/affiliates" }] : []),
    ],
  };
}
