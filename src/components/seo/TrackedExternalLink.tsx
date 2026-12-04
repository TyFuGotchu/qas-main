"use client";

import type { ReactNode } from "react";
import { trackGaEvent } from "@/lib/analytics/ga-events";

export function TrackedExternalLink({
  href,
  eventName,
  children,
  className,
}: {
  href: string;
  eventName: "whop_store_click" | "affiliate_link_click" | "prop_firm_protocol_click";
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        trackGaEvent(eventName, { link_url: href, outbound: true });
      }}
    >
      {children}
    </a>
  );
}
