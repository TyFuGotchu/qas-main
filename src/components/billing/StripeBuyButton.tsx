import { WHOP_LINKS } from "@/lib/whop";

/** Old Stripe buy-button embed. Checkout now opens the Whop store. */
export function StripeBuyButton({ buyButtonId }: { buyButtonId?: string }) {
  void buyButtonId;
  return (
    <a
      href={WHOP_LINKS.store}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm text-[#F3F5F7]"
    >
      Buy on Whop
    </a>
  );
}
