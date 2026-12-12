import { LABEL, PANEL } from "./ui";

const LAYERS = [
  {
    title: "Layer 1 · On-chain risk",
    body: "Any Base contract, read by GoPlus and BaseScan/RPC: honeypot simulation, buy and sell tax, LP lock, owner powers, proxy and mint flags. The Tripwire Risk Score turns those checks into one 0–100 gate before you size anything.",
  },
  {
    title: "Layer 2 · What a scan is not",
    body: "A Tripwire reading is a filter on contract checks. It does not price a token, predict a chart, or replace your own review of the contract.",
  },
];

export function Overview() {
  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <p className={LABEL}>What Tripwire is</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
        An onchain token scanner
      </h2>
      <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-[#C9C2D6]">
        Tripwire reads a Base token contract and turns those checks into one score. $TRIPWIRE is a
        utility token for holder panels on this scanner. It is not an investment, a share, or a claim
        on revenue.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {LAYERS.map((layer) => (
          <div key={layer.title} className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A78BFA]">
              {layer.title}
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">{layer.body}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[#5B6472]">
        Contract checks reduce a specific set of risks. They do not price a token, predict a chart,
        or promise a return.
      </p>
    </section>
  );
}
