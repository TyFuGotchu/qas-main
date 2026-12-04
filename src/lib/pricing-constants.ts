/** Public prices and checkout URLs. Checkout is Whop. See src/lib/whop.ts. */

import { PRICES, WHOP_LINKS } from "@/lib/whop";

export const ACCESS_CHECKOUT_URL = WHOP_LINKS.quantMonthly;
export const PREMIUM_CHECKOUT_URL = WHOP_LINKS.quantMonthly;

/** Monthly Quant Protocol price, without the cadence words. */
export const PREMIUM_PRICE = PRICES.quantMonthly.display;
export const PREMIUM_PRICE_NUMBER = PRICES.quantMonthly.amount;

export type CheckoutOffer = "trial" | "discount" | "premium";

/** Every public checkout offer opens Whop. Trial and discount links are retired. */
export function getCheckoutUrl(offer: CheckoutOffer = "premium"): string {
  void offer;
  return WHOP_LINKS.quantMonthly;
}

export function getPremiumCheckoutUrl(withPromo = false): string {
  void withPromo;
  return WHOP_LINKS.quantMonthly;
}

/** Retired $29 kit. Kept so older admin screens still compile. Not sold on the site. */
export const CHALLENGE_KIT_PRICE = "$29";
export const CHALLENGE_KIT_PATH = "/challenge-kit";
export const CHALLENGE_KIT_PDF = "/products/qs-7-day-challenge-kit.pdf";

export function getChallengeKitCheckoutUrl(): string | null {
  return null;
}
