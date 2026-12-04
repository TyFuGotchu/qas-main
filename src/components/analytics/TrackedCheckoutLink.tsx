"use client";

import type { ReactNode } from "react";
import { trackBeginCheckout } from "@/lib/analytics/ga-events";
import {
  type CheckoutOffer,
  getCheckoutUrl,
  PREMIUM_PRICE_NUMBER,
} from "@/lib/pricing-constants";
import { cn } from "@/lib/utils";

interface TrackedCheckoutLinkProps {
  source: string;
  children: ReactNode;
  className?: string;
  withPromo?: boolean;
  offer?: CheckoutOffer;
}

/** Whop checkout link that fires GA4 begin_checkout. */
export function TrackedCheckoutLink({
  source,
  children,
  className,
  withPromo = true,
  offer = "premium",
}: TrackedCheckoutLinkProps) {
  void withPromo;
  const href = getCheckoutUrl(offer);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(className)}
      onClick={() => trackBeginCheckout(`${source}_${offer}`, PREMIUM_PRICE_NUMBER)}
    >
      {children}
    </a>
  );
}
