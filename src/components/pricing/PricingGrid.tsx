import { CONSUMER_PLANS } from "@/lib/plans";

export function PricingGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {CONSUMER_PLANS.map((plan) => (
        <article
          key={plan.id}
          className="rounded-[16px] border border-white/[0.1] bg-[#0B0D12] p-6"
        >
          <h3 className="text-lg font-semibold text-[#F3F5F7]">{plan.name}</h3>
          <p className="mt-2 text-2xl text-[#F3F5F7]">
            {plan.price}
            <span className="text-sm text-[#9AA3B2]">{plan.period}</span>
          </p>
          <p className="mt-3 text-sm text-[#C9C2D6]">{plan.summary}</p>
          <a
            href={plan.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-11 items-center text-sm text-[#7FE7DC] hover:underline"
          >
            Buy on Whop
          </a>
        </article>
      ))}
    </div>
  );
}
