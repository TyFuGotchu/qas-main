import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_FOOTER } from "@/lib/site-ia";
import { TRIPWIRE_BOT_URL, TRIPWIRE_NOTE } from "@/lib/tripwire";

const TITLE = "How to Spot a Rug on Base | Tripwire";
const DESCRIPTION =
  "How honeypots, hidden buy and sell tax, unlocked liquidity, and risky deployers show up on Base, and how to scan the contract in Tripwire first.";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Tripwire", path: "/tripwire" },
  { name: "How to spot a rug", path: "/tripwire/how-to-spot-a-rug" },
];

const PRIMARY =
  "inline-flex h-11 items-center justify-center rounded-[6px] border border-white/[0.12] bg-[#141A24] px-5 text-sm font-medium tracking-tight text-[#F3F5F7] transition-colors hover:border-[#7FE7DC]/40 hover:text-[#7FE7DC]";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/tripwire/how-to-spot-a-rug",
  keywords: ["Base rug pull", "honeypot check", "Tripwire Scanner"],
});

export default function HowToSpotARugPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <JsonLdScript data={breadcrumbJsonLd(CRUMBS)} />
      <Breadcrumbs items={CRUMBS} />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA3B2]">
        Tripwire Scanner
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#F3F5F7] sm:text-5xl">
        How to spot a rug on Base
      </h1>
      <div className="mt-5 space-y-4 text-lg leading-relaxed text-[#C9C2D6]">
        <p>
          A rug on Base is a contract problem, not a red candle. The token can show a name, a chart,
          and a buy button while the sell path is closed, the tax can move, or the liquidity can
          leave. This guide is the short list of those checks: honeypots, hidden buy and sell tax,
          unlocked liquidity, and a deployer or owner who can still change the rules. It is not a
          price view and not a list of tokens to buy.
        </p>
        <p>
          Quicksilver Algo Systems built Tripwire Scanner for this job. You paste a Base contract
          address. The bot runs the checks and returns a risk score from 0 to 100. Free scans are
          open to everyone. The score is a summary of the contract checks. It is not a forecast, and
          a lower number is not a promise that the token will hold a price.
        </p>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Honeypots</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            A honeypot is a token you can buy and cannot sell, or can sell only on terms that make
            the trade fail. The chart will not tell you. A swap page will often let the buy through
            because the buy path is the one left open. The test that matters is a simulation of both
            sides. Tripwire runs a buy and a sell against the pair and reports whether the sell would
            succeed. If the simulated sell fails, treat the token as a honeypot and stop.
          </p>
          <p>
            Some honeypots are blunt. The sell function reverts for every wallet except one. Others
            are quieter. A blacklist, a trading switch that starts closed, or a limit that blocks
            sells over a tiny size can pass a careless glance. The simulation is there so you do not
            have to guess which trick it is. A failed sell is enough. Do not hunt for a second route
            to force a sell the contract refused.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Hidden buy and sell tax</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            Hidden tax is a fee the contract takes on a buy, a sell, or a plain transfer. A fee that
            is stated and stable can be a normal part of a token. A fee that is high, larger on the
            sell, or changeable by an owner is a trap. You can buy at one rate and meet a different
            rate only when you try to leave. Read the tax the scanner prints. Do not trust a tax
            figure from a reply, a banner, or the name of the token.
          </p>
          <p>
            If an owner can set the fee, the number you see is the number right now. It is not a rule
            they cannot break. A buy tax and a sell tax are separate. A token can look cheap to enter
            and expensive to exit. If either side is high enough that a normal sell would fail or
            return almost nothing, you do not have a market. You have a door that opens one way.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Unlocked liquidity</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            Liquidity is the pool a swap trades against. On Base that pool is usually the token paired
            with ETH or a stablecoin. The LP tokens are the claim on that pool. If the deployer still
            holds them and they are not locked, the deployer can remove the pool. After that, a sell
            has nothing to fill against. The price you saw was the pool, and the pool can be gone.
            That is the usual rug.
          </p>
          <p>
            A lock means a locker contract holds the LP and an unlock time is set. The word locked,
            written in a post with no locker and no time, is not a lock. Tripwire reports the lock
            status so you can see whether the position is actually held there. An unlocked pool is a
            reason to stop even when the honeypot test passes. A sell that works today does not work
            after the pool is pulled. Check the lock before you care about the chart.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Risky deployers and owners</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            The deployer is the wallet that created the contract. The owner is whatever address still
            has admin rights. Those can be the same wallet or two different ones. The rights that
            matter are mint, blacklist, pause, set-tax, and any function that can move balances or
            block a wallet. A renounced owner removes some of those switches. It does not remove a
            back door that lives on a second contract, and it does not lock liquidity by itself.
          </p>
          <p>
            Read the owner checks as a list of remaining powers, not as a badge. A token whose owner
            can mint has no fixed supply, no matter what a post claims. A deployer who has shipped
            the same shape of contract many times, with the same tax pattern and the same unlocked
            pool, is showing a method. You do not need that history to reject one bad contract. You
            do need the checks on this contract. Tripwire runs the deployer and owner checks so the
            bytecode is not your first step.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">What the score is not</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            The risk score adds those results into a number from 0 to 100. Use it as a gate. A
            high-risk result means at least one check failed in a way that can trap a buyer. A lower
            result means the checks that ran did not find that kind of trap. It does not mean the
            token is safe, fairly priced, or something you should buy. New tricks, proxy changes, and
            edits made after the scan sit outside a single report.
          </p>
          <p>
            Scans reduce risk. They cannot catch everything. A clean scan can still be a token that
            later has no buyers, because a scanner does not create a market. Nothing on this page is
            financial advice. Tripwire is a utility for reading a contract before a swap. $TRIPWIRE,
            the token on Base, is the utility token for the scanner. Holding 300,000 $TRIPWIRE and
            running /verify in the bot unlocks unlimited scans, full reports, alerts, and /watch.
            That holding is access to the tool. It is not a claim on a return.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-[#F3F5F7]">Scan the token in Tripwire</h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-[#C9C2D6]">
          <p>
            Before you buy, open Tripwire and paste the Base contract address. Read the honeypot
            result, the tax, the LP lock, the owner powers, and the score. Free scans do not require
            a holding. The{" "}
            <Link href="/tripwire" className="text-[#7FE7DC] hover:underline">
              Tripwire page
            </Link>{" "}
            has the bot link, the group link, and the $TRIPWIRE contract. The scan is the step. The
            buy is a separate decision the tool will not make for you.
          </p>
        </div>
        <a
          href={TRIPWIRE_BOT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${PRIMARY} mt-6`}
        >
          Open the free scanner
        </a>
      </section>

      <p className="mt-10 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{TRIPWIRE_NOTE}</p>
      <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">{LEGAL_FOOTER}</p>
    </article>
  );
}
