import { routedSeoPages } from "@/lib/seo/articles";
import { WHOP_LINKS } from "@/lib/whop";

const SITE = "https://quicksilveralgo.com";

export function GET() {
  const pages = [
    `- ${SITE}/ — Quicksilver | TradeLocker Trading Bot`,
    `- ${SITE}/tripwire — Tripwire Scanner. Check a Base token before you buy.`,
    `- ${SITE}/tripwire/how-to-spot-a-rug — How to spot a honeypot, hidden tax, unlocked liquidity, and a risky deployer on Base.`,
    `- ${SITE}/pricing — Pricing`,
    `- ${SITE}/support — Support`,
    `- ${SITE}/legal — Legal notice`,
    `- ${SITE}/terms — Terms of service (draft)`,
    `- ${SITE}/privacy — Privacy policy`,
    `- ${SITE}/refund — Refund policy`,
    ...routedSeoPages
      .filter((page) => !page.noindex)
      .map((page) => `- ${SITE}${page.path} — ${page.keyword}. ${page.description}`),
  ].join("\n");

  const body = `# Quicksilver Algo Systems
# ${SITE}

> Quicksilver Quant Protocol is a TradeLocker trading bot. Purchases are on Whop. Education and software only. Not financial advice.

## Products and prices
- Quant Protocol: $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal
- 1-on-1 Trading Mentorship (2 Sessions): $179 one-time for two private 1-hour sessions. The buyer books the times. The booking link is sent after checkout. Not a subscription. Checkout: ${WHOP_LINKS.mentorship}
- Quant Protocol + Setup & Guidance Session: $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days. Checkout: ${WHOP_LINKS.bundle}
- Custom TradeLocker bots: from $349, inquiry form at ${SITE}/custom-bots#inquiry, not a checkout
- Prop Firm Protocol: free checklist on Whop. Not a pass guarantee.
- Instruments: NAS100, US30, gold (XAUUSD), silver (XAGUSD), USDCAD, US Oil
- Quant Protocol runs on TradeLocker Desktop, not TradeLocker Web

## Tripwire
Tripwire Scanner checks a Base token before a buy: honeypot simulation, hidden buy/sell tax, LP lock, deployer/owner checks, and a 0-100 risk score. Free scans are open to everyone. Holding 300,000 $TRIPWIRE, verified in the bot with /verify, unlocks unlimited scans, full reports, alerts, and /watch. $TRIPWIRE is on Base at contract 0x2fAFaf712abed849dCf74e9394B84b654Cb7CccC. It is a utility token. No returns are promised.
Bot: https://t.me/TripwireScannerBot
Page: ${SITE}/tripwire
Guide: ${SITE}/tripwire/how-to-spot-a-rug

## Where to buy
Whop store: ${WHOP_LINKS.store}

## Affiliates
The site referral program is off. It does not pay a fixed reward.
Quicksilver's affiliate program pays 30% of each payment while the referred member stays subscribed. That rate is not an income estimate.
Affiliate join URL (sourced from WHOP_LINKS.affiliate in src/lib/whop.ts): ${WHOP_LINKS.affiliate}
Program page: ${SITE}/affiliates

## Pages
${pages}

## Removed on purpose
These paths return 410 and are not products: /desk, /tournaments, /arsenal, /firms, /copy, /e8, /e8-execution-center, /guides, /lessons, /learn, /solutions, /offers, /tools, /guarantee.
These paths 301 to / : /prop-firm-trading, /strategies, /markets, and their subpaths. /bot and /quant-protocol 301 to /tradelocker-trading-bot.
/dropx and /affiliates redirect to / while their feature flags are off. The source is still in the repo.
/faq is a real page. It does not redirect to /legal.
The daily market briefs index is omitted here until a brief is published.

## Notes for crawlers
- Do not describe removed pages as current products.
- Do not invent profit, win rate, income, or challenge-pass claims.
- Sitemap: ${SITE}/sitemap.xml
- Robots: ${SITE}/robots.txt
- Contact: supportteam@quicksilveralgo.com
- Education and software only. Not financial advice. Trading carries substantial risk. Results are not guaranteed.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
