export { ACCESS_CHECKOUT_URL, PREMIUM_PRICE as ACCESS_PRICE } from "@/lib/pricing-constants";

export const SITE_POSITIONING =
  "Quicksilver is an independent dev studio shipping open infrastructure for AI agents, tokens and traders onchain. Live on Base, expanding to other networks.";

export const HOME_H1 = "We build onchain tools on Base and beyond.";

export const LEGAL_FOOTER =
  "Software and data tools only. Not financial advice. Crypto assets are volatile and can lose value. Quicksilver is not a broker, exchange or investment adviser.";

export const PUBLIC_NAV = [
  { href: "/", label: "Home", external: false },
  { href: "/tripwire", label: "Tripwire", external: false },
  { href: "/valid8", label: "Valid8", external: false },
  { href: "/academy", label: "Academy", external: false },
  { href: "/support", label: "Support", external: false },
] as const;

export const FOOTER_PROJECTS = [
  { href: "/valid8", label: "Valid8" },
  { href: "/valid8/agents", label: "Agents" },
  { href: "/valid8/leaderboard", label: "Leaderboard" },
  { href: "/valid8/token", label: "Valid8 Token" },
  { href: "/tripwire", label: "Tripwire" },
] as const;

export const FOOTER_RESOURCES = [
  { href: "/academy", label: "Academy" },
  { href: "/briefs", label: "Briefs" },
  { href: "/glossary", label: "Glossary" },
  { href: "/faq", label: "FAQ" },
  { href: "/valid8/docs", label: "API docs" },
  { href: "/valid8/mcp", label: "MCP" },
  { href: "/about", label: "About" },
] as const;

/** @deprecated Use FOOTER_PROJECTS and FOOTER_RESOURCES. Kept so older imports compile. */
export const FOOTER_MORE = [...FOOTER_PROJECTS, ...FOOTER_RESOURCES] as const;

export const LEGAL_NAV = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/legal", label: "Legal" },
] as const;

export const FOOTER_NAV = PUBLIC_NAV;
