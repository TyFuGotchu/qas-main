/**
 * Every Whop URL used by the site.
 * Quant Protocol and the free protocol open the store.
 * Mentorship, the setup session, and affiliates use their own Whop URLs.
 */
export const WHOP_STORE_URL = "https://whop.com/quicksilver-algo/";

export const WHOP_LINKS = {
  store: WHOP_STORE_URL,
  quantMonthly: WHOP_STORE_URL,
  quantAnnual: WHOP_STORE_URL,
  mentorship: "https://whop.com/checkout/plan_w50r11rRW2Qj4",
  bundle: "https://whop.com/checkout/plan_ITYrf52HUsj9G",
  propFirmProtocol: WHOP_STORE_URL,
  affiliate: "https://whop.com/quicksilver-algo/affiliates/",
} as const;

export type WhopLinkKey = keyof typeof WHOP_LINKS;

export const PRICES = {
  quantMonthly: {
    name: "Quant Protocol",
    amount: 199,
    display: "$199",
    cadence: "every 30 days",
  },
  quantAnnual: {
    name: "Quant Protocol 12 months",
    amount: 1499,
    display: "$1,499",
    cadence: "one payment for 12 months, no auto-renewal",
  },
  mentorship: {
    name: "1-on-1 Trading Mentorship (2 Sessions)",
    amount: 179,
    display: "$179",
    cadence:
      "one-time for two private 1-hour sessions you book yourself. The booking link is sent after checkout. Not a subscription.",
  },
  bundle: {
    name: "Quant Protocol + Setup & Guidance Session",
    amount: 297,
    display: "$297",
    cadence:
      "$199 for the first month plus $98 for one private 1-hour setup and guidance session today, then $199 every 30 days",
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
  "Quant Protocol is $199 every 30 days or $1,499 for 12 months (one payment, no auto-renewal). 1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions. Quant Protocol + Setup & Guidance Session is $297 today ($199 first month + $98 for one private 1-hour setup and guidance session), then $199 every 30 days. Custom bots start at $349. Prop Firm Protocol is free. Buy on Whop.";

export const COMMUNITY_BENEFITS = [
  "Start Here setup guide",
  "Quicksilver Academy course",
  "Daily Market Briefs",
  "Announcements",
  "Chats: General, Trade Ideas, Wins & Journals, and Bot Support",
] as const;
