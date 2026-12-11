import { LABEL, PANEL } from "./ui";

const ITEMS = [
  {
    title: "AI & autonomous agent risk guardrails",
    body: "Contract and execution guardrails that an autonomous agent can call before it sizes a position, so an unsupervised bot cannot skip the checks a human would run.",
  },
  {
    title: "Agent verification tools",
    body: "Proof-of-behaviour checks for agent-traded accounts: pledge state, verified burns, and rank continuity, readable before an account is trusted with capital.",
  },
  {
    title: "Expanded cross-domain automation",
    body: "The same risk gate extended past Base tokens into the instruments the protocol already runs, so one rule set covers the whole workflow.",
  },
];

/** Roadmap of holder utilities in development. No dates, no return claims. */
export function Roadmap() {
  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={LABEL}>Roadmap</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#F3F5F7]">
            Tripwire Ecosystem Roadmap (Coming Soon)
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#FBBF24]/30 bg-[#FBBF24]/[0.06] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#FBBF24]">
          Coming soon
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {ITEMS.map((item) => (
          <div
            key={item.title}
            className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-[#A78BFA]">
                {item.title}
              </p>
              <span className="shrink-0 rounded-[3px] border border-white/[0.12] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#9AA3B2]">
                Soon
              </span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">{item.body}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Items above are software utilities in development. There are no release dates, no promised
        features, and no financial return claims. Roadmap items can change before release.
      </p>
    </section>
  );
}
