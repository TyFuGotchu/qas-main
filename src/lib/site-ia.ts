export { ACCESS_CHECKOUT_URL, PREMIUM_PRICE as ACCESS_PRICE } from "@/lib/pricing-constants";

export const SITE_POSITIONING =
  "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Quant Protocol is $199 per month on Whop.";

export const HOME_H1 = "TradeLocker trading bot";

export const LEGAL_FOOTER =
  "Education and software only. Not financial advice. Trading carries substantial risk. Results are not guaranteed. Quicksilver is not a broker or prop firm.";

export const PUBLIC_NAV = [
  { href: "/", label: "Home", external: false },
  { href: "/tripwire", label: "Tripwire", external: false },
  { href: "/valid8", label: "Valid8", external: false },
  { href: "/academy", label: "Academy", external: false },
  { href: "/support", label: "Support", external: false },
  { href: "/login", label: "Login", external: false },
] as const;

/** Pages that stay linked in the footer so they are not orphaned from the nav. */
export const FOOTER_MORE = [
  { href: "/valid8/agents", label: "Agents" },
  { href: "/valid8/leaderboard", label: "Leaderboard" },
  { href: "/valid8/token", label: "Valid8 Token" },
  { href: "/pricing", label: "Pricing" },
  { href: "/mentorship", label: "Mentorship" },
  { href: "/custom-bots", label: "Custom Bots" },
  { href: "/briefs", label: "Briefs" },
  { href: "/glossary", label: "Glossary" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
] as const;

export const LEGAL_NAV = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund", label: "Refunds" },
  { href: "/legal", label: "Legal" },
] as const;

export const FOOTER_NAV = PUBLIC_NAV;
