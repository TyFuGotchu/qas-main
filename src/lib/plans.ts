import { PRICES, WHOP_LINKS } from "@/lib/whop";

/** Offers shown if a pricing grid is rendered. All paid links go to Whop. */
export const CONSUMER_PLANS = [
  {
    id: "quant-monthly",
    name: PRICES.quantMonthly.name,
    price: PRICES.quantMonthly.display,
    priceNumber: PRICES.quantMonthly.amount,
    period: " / 30 days",
    href: WHOP_LINKS.quantMonthly,
    summary: "Quicksilver Quant Protocol on TradeLocker, billed every 30 days.",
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
    period: "",
    href: WHOP_LINKS.mentorship,
    summary: "Two private 1-hour sessions for $179, paid once. You book the times.",
  },
  {
    id: "bundle",
    name: PRICES.bundle.name,
    price: PRICES.bundle.display,
    priceNumber: PRICES.bundle.amount,
    period: "",
    href: WHOP_LINKS.bundle,
    summary:
      "$297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days.",
  },
] as const;

export type ConsumerPlanId = (typeof CONSUMER_PLANS)[number]["id"];

export const WEBHOOK_PUBLIC_URL = "https://quicksilveralgo.com/api/webhooks/tradingview";
export const WEBHOOK_API_ALIAS = "https://api.quicksilveralgo.com/webhooks/tradingview";
