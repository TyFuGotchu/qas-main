import { PRICES, WHOP_LINKS } from "@/lib/whop";

/** Offers shown if a pricing grid is rendered. All paid links go to Whop. */
export const CONSUMER_PLANS = [
  {
    id: "quant-monthly",
    name: PRICES.quantMonthly.name,
    price: PRICES.quantMonthly.display,
    priceNumber: PRICES.quantMonthly.amount,
    period: "/month",
    href: WHOP_LINKS.quantMonthly,
    summary: "Quicksilver Quant Protocol on TradeLocker, billed monthly.",
  },
  {
    id: "quant-annual",
    name: PRICES.quantAnnual.name,
    price: PRICES.quantAnnual.display,
    priceNumber: PRICES.quantAnnual.amount,
    period: "",
    href: WHOP_LINKS.quantAnnual,
    summary: "12 months of Quant Protocol. One payment. No auto-renewal.",
  },
  {
    id: "mentorship",
    name: PRICES.mentorship.name,
    price: PRICES.mentorship.display,
    priceNumber: PRICES.mentorship.amount,
    period: "/week",
    href: WHOP_LINKS.mentorship,
    summary: "One-on-one mentorship, billed weekly.",
  },
  {
    id: "bundle",
    name: PRICES.bundle.name,
    price: PRICES.bundle.display,
    priceNumber: PRICES.bundle.amount,
    period: "",
    href: WHOP_LINKS.bundle,
    summary: "1 month of Quant Protocol plus 1 week of mentorship, then $199/month.",
  },
] as const;

export type ConsumerPlanId = (typeof CONSUMER_PLANS)[number]["id"];

export const WEBHOOK_PUBLIC_URL = "https://quicksilveralgo.com/api/webhooks/tradingview";
export const WEBHOOK_API_ALIAS = "https://api.quicksilveralgo.com/webhooks/tradingview";
