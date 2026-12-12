import { LABEL, PANEL } from "./ui";

export function PlatformDisclosure() {
  return (
    <section className={`${PANEL} p-5 sm:p-6`}>
      <p className={LABEL}>Platform &amp; risk disclosure</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F3F5F7]">
        Read this before you scan
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBBF24]">
            Base contracts
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            Tripwire reads token contracts on Base. A scan is a data tool. It does not place trades
            and it does not hold funds.
          </p>
        </div>
        <div className="rounded-[10px] border border-white/[0.08] bg-[#0B0B14] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBBF24]">
            You decide
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#9AA3B2]">
            You stay responsible for any transaction you send. A score is not a recommendation and
            not a promise that a token is safe.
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
        No profit claims. Crypto assets are volatile and can lose value. The Tripwire score and
        status feed are filters built on third-party and onchain data. A clean score is not a safety
        guarantee.
      </p>
    </section>
  );
}
