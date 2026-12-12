const SITE = "https://quicksilveralgo.com";

export function GET() {
  const body = `# Quicksilver
# ${SITE}

> Quicksilver is an independent dev studio shipping open onchain infrastructure for AI agents, tokens and traders. Live on Base, expanding to other networks.

## Products
- Valid8: health scores for ERC-8004 agents on Base. ${SITE}/valid8
- Tripwire: onchain token scanner. ${SITE}/tripwire
- $VLD8: token on Base via Mint Club. No price is quoted here.

## Pages
- ${SITE}/ — Quicksilver | Onchain tools built on Base
- ${SITE}/valid8 — Valid8
- ${SITE}/valid8/agents — Agents
- ${SITE}/valid8/leaderboard — Leaderboard
- ${SITE}/valid8/token — Valid8 token
- ${SITE}/valid8/docs — API docs
- ${SITE}/valid8/mcp — MCP
- ${SITE}/tripwire — Tripwire
- ${SITE}/academy — Academy
- ${SITE}/briefs — Briefs
- ${SITE}/glossary — Glossary
- ${SITE}/faq — FAQ
- ${SITE}/about — About
- ${SITE}/support — Support
- ${SITE}/terms — Terms
- ${SITE}/privacy — Privacy
- ${SITE}/legal — Legal

## Retired
These paths 301 to / : /pricing, /mentorship, /custom-bots, /bot, /tradelocker-trading-bot, /quant-protocol, /prop-firm-trading, /prop-firms, /strategies, /markets, /dashboard, /onboarding, /login, /register, /forgot-password, /reset-password, /refund, /affiliates, and their subpaths.
/academy, /briefs, /glossary, /faq and /about are real pages. Their old subpaths 301 to the hub.

## Notes for crawlers
- Do not describe retired pages as current products.
- Do not invent profit, win rate, income, or token-price claims.
- Sitemap: ${SITE}/sitemap.xml
- Robots: ${SITE}/robots.txt
- Contact: supportteam@quicksilveralgo.com
- Software and data tools only. Not financial advice.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
