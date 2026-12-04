/**
 * Every Whop URL used by the site.
 * Swap a product key for a direct Whop product link when you have one.
 * Until then, every paid and free offer opens the store.
 */
export const WHOP_STORE_URL = "https://whop.com/quicksilver-algo/";

export const WHOP_LINKS = {
  store: WHOP_STORE_URL,
  quantMonthly: WHOP_STORE_URL,
  quantAnnual: WHOP_STORE_URL,
  mentorship: WHOP_STORE_URL,
  bundle: WHOP_STORE_URL,
  propFirmProtocol: WHOP_STORE_URL,
  /** Swap this for a direct Whop affiliate link when you have one. */
  affiliate: "https://whop.com/quicksilver-algo/",
} as const;

export type WhopLinkKey = keyof typeof WHOP_LINKS;

export const PRICES = {
  quantMonthly: {
    name: "Quant Protocol",
    amount: 199,
    display: "$199",
    cadence: "per month",
  },
  quantAnnual: {
    name: "Quant Protocol 12 months",
    amount: 1499,
    display: "$1,499",
    cadence: "one payment for 12 months, no auto-renewal",
  },
  mentorship: {
    name: "1-on-1 Mentorship",
    amount: 179,
    display: "$179",
    cadence: "per week",
  },
  bundle: {
    name: "Bundle",
    amount: 297,
    display: "$297",
    cadence: "1 month Quant + 1 week mentorship, then $199/month",
  },
  customBot: {
    name: "Custom bot builds",
    amount: 349,
    display: "From $349",
    cadence: "inquiry only, not a checkout",
  },
  propFirmProtocol: {
    name: "Prop Firm Protocol",
    amount: 0,
    display: "Free",
    cadence: "on Whop",
  },
} as const;

export const PRICE_META =
  "Quant Protocol is $199/month or $1,499 for 12 months (one payment, no auto-renewal). Mentorship is $179/week. The bundle is $297, then $199/month. Custom bots start at $349. Prop Firm Protocol is free. Buy on Whop.";

export const COMMUNITY_BENEFITS = [
  "Start Here setup guide",
  "Quicksilver Academy course",
  "Daily Market Briefs",
  "Announcements",
  "Chats: General, Trade Ideas, Wins & Journals, and Bot Support",
] as const;
