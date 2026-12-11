import { TrackedExternalLink } from "@/components/seo/TrackedExternalLink";
import { COMMUNITY_BENEFITS, WHOP_LINKS } from "@/lib/whop";

const LINK_CLASS =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

export function WhopCommunitySection() {
  return (
    <section className="mt-16 rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6">
      <h2 className="text-xl font-semibold text-[#F3F5F7]">
        Join the Quicksilver Community on Whop
      </h2>
      <p className="mt-3 text-base leading-relaxed text-[#C9C2D6]">
        The community, courses, and briefs live on Whop. Purchases and billing
        are handled there.
      </p>
      <ul className="mt-4 space-y-2 text-base text-[#C9C2D6]">
        {COMMUNITY_BENEFITS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <TrackedExternalLink
          href={WHOP_LINKS.store}
          eventName="whop_store_click"
          className={LINK_CLASS}
        >
          Join the community
        </TrackedExternalLink>
        <TrackedExternalLink
          href={WHOP_LINKS.propFirmProtocol}
          eventName="prop_firm_protocol_click"
          className={LINK_CLASS}
        >
          Get the free Prop Firm Protocol on Whop
        </TrackedExternalLink>
      </div>
      <p className="mt-6 text-sm text-[#9AA3B2]">
        <a href={WHOP_LINKS.affiliate} className="text-[#7FE7DC] hover:underline" target="_blank" rel="noopener noreferrer">
          Earn 30% recurring as an affiliate
        </a>
      </p>
    </section>
  );
}
