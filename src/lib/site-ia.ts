export { ACCESS_CHECKOUT_URL, PREMIUM_PRICE as ACCESS_PRICE } from "@/lib/pricing-constants";
import { WHOP_LINKS } from "@/lib/whop";

export const SITE_POSITIONING =
  "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Quant Protocol is $199 per month on Whop.";

export const HOME_H1 = "Automated trading bot for TradeLocker";

export const LEGAL_FOOTER =
  "Education and software only. Not financial advice. Trading carries substantial risk. Results are not guaranteed. Quicksilver is not a broker or prop firm.";

export const PUBLIC_NAV = [
  { href: "/", label: "Home", external: false },
  { href: "/bot", label: "Bot", external: false },
  { href: "/pricing", label: "Pricing", external: false },
  { href: WHOP_LINKS.store, label: "Community", external: true },
  { href: "/login", label: "Login", external: false },
  { href: "/support", label: "Support", external: false },
] as const;

export const LEGAL_NAV = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund", label: "Refunds" },
  { href: "/legal", label: "Legal" },
] as const;

export const FOOTER_NAV = PUBLIC_NAV;
