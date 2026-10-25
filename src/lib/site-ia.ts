export { ACCESS_CHECKOUT_URL, PREMIUM_PRICE as ACCESS_PRICE } from "@/lib/pricing-constants";

export const SITE_POSITIONING =
  "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Full access is $199 per month.";

export const HOME_H1 = "Automated trading bot for TradeLocker";

export const LEGAL_FOOTER =
  "Educational software. Trading is high risk. No guarantees of profit. Quicksilver is not a broker or prop firm.";

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/bot", label: "Bot" },
  { href: "/pricing", label: "Pricing" },
  { href: "/login", label: "Login" },
  { href: "/support", label: "Support" },
  { href: "/legal", label: "Legal" },
] as const;

export const FOOTER_NAV = PUBLIC_NAV;
