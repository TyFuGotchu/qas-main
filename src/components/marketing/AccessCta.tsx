import { ACCESS_CHECKOUT_URL, ACCESS_PRICE } from "@/lib/site-ia";

const CLASS_NAME =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

export function AccessCta({
  children = `Start for ${ACCESS_PRICE}`,
}: {
  children?: string;
}) {
  return (
    <a href={ACCESS_CHECKOUT_URL} className={CLASS_NAME}>
      {children}
    </a>
  );
}
