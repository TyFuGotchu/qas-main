import { LABEL, PANEL } from "./ui";

export function PlatformDisclosure() {
  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <p className={LABEL}>Platform &amp; risk disclosure</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
        Read this before you request access
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBBF24]">
            Desktop only
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            Quicksilver Quant Protocol requires TradeLocker Desktop. It does not run on TradeLocker
            Web.
          </p>
        </div>
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBBF24]">
            You supervise
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            The software places orders, but you stay responsible for risk, session supervision, and
            stopping it. Never leave it unattended on an account you cannot monitor.
          </p>
        </div>
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBBF24]">
            Utility token
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            $TRIPWIRE is a software utility and access pass only. It is not an investment, security,
            or revenue share.
          </p>
        </div>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[#9AA3B2]">
        No guaranteed profits, no challenge-pass promises, and no performance claims. Trading
        carries the risk of losing capital, and past results never guarantee future outcomes. The
        Tripwire Risk Score and status feed are filters built on third-party data; a clean score is
        not a safety guarantee and never a buy signal.
      </p>
    </section>
  );
}
