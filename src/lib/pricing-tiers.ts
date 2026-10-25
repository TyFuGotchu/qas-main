import type { PricingTier } from "@/types";

export {
  PREMIUM_CHECKOUT_URL,
  PREMIUM_PRICE,
  getPremiumCheckoutUrl,
} from "@/lib/pricing-constants";

import {
  ACCESS_CHECKOUT_URL,
  PREMIUM_PRICE,
} from "@/lib/pricing-constants";

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "tier-access",
    name: "Full access",
    tier: "Premium Quant",
    price: PREMIUM_PRICE,
    period: "/ month",
    features: [
      "Quicksilver Quant Protocol bot on TradeLocker",
      "More bots included for subscribers as they are released",
      "Email support at supportteam@quicksilveralgo.com",
    ],
    ctaLink: ACCESS_CHECKOUT_URL,
    recommended: true,
  },
];
