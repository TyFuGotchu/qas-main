/**
 * Canonical money-page graph for SEO recovery.
 * Keep this list short and high-quality — authority over volume.
 */



/** Bump when money-page content materially improves (sitemap + schema freshness). */
export const SEO_RECOVERY_REFRESHED = "2026-08-29";

export type MoneyPageLink = {
  href: string;
  title: string;
  description: string;
  priority: "core" | "learn" | "support";
};

/** Primary commercial + ranking URLs Google should re-crawl first. */
export const MONEY_PAGES: MoneyPageLink[] = [
  {
    href: "/",
    title: "Quicksilver Algo home",
    description:
      "Quicksilver Quant Protocol for TradeLocker. $199/month on Whop.",
    priority: "core",
  },
  {
    href: "/tradelocker-trading-bot",
    title: "Quicksilver Quant Protocol",
    description:
      "TradeLocker algo trading bot. Desktop required. $199/month or $1,499 for 12 months on Whop.",
    priority: "core",
  },
  {
    href: "/prop-firm-trading",
    title: "Prop firm trading rules",
    description:
      "Daily loss, drawdown, and position size for automated trading. No pass guarantee.",
    priority: "core",
  },
  {
    href: "/prop-firm-trading/daily-loss-limits",
    title: "Daily loss limits",
    description:
      "How a daily loss cap ends a session. Generic rules. No firm list and no pass promise.",
    priority: "core",
  },
  {
    href: "/strategies",
    title: "Strategies",
    description: "SuperTrend, sessions, and levels. Education only. No signals.",
    priority: "learn",
  },
  {
    href: "/markets",
    title: "Markets",
    description: "NAS100, US30, gold, silver, USDCAD, and US Oil.",
    priority: "learn",
  },
  {
    href: "/academy",
    title: "Quicksilver Academy",
    description: "The course on Whop. Education only. No fake ratings.",
    priority: "learn",
  },
  {
    href: "/affiliates",
    title: "Affiliate program",
    description: "30% recurring while the referred member stays subscribed. No income promise.",
    priority: "core",
  },
  {
    href: "/faq",
    title: "FAQ",
    description: "Pricing, Premium access, bots, and account help.",
    priority: "support",
  },
];

export const HOMEPAGE_FAQS: { question: string; answer: string }[] = [
  {
    question: "What is Quicksilver Algo?",
    answer:
      "Quicksilver Quant Protocol is a TradeLocker bot. Quant Protocol is $199/month on Whop. Prop Firm Protocol is free on Whop.",
  },
  {
    question: "How do I get the Quicksilver Quant Protocol bot on TradeLocker?",
    answer:
      "Subscribe to Premium Quant, install TradeLocker Desktop (the bot is not available on TradeLocker Web), open Quicksilver → Trading Bots → Quant Protocol for settings, then enable the bot from the TradeLocker desktop marketplace.",
  },
  {
    question: "Is the 7-day playbook a guaranteed pass?",
    answer: `No. It is a day-by-day framework: profit caps so no single day becomes more than ~20% of total profit where that rule applies, fixed risk, and a tracker. You can still lose. Confirm your firm’s current rules.`,
  },
  {
    question: "How much is Premium Quant?",
    answer:
      "Quant Protocol is $199/month, or $1,499 for 12 months as one payment. Buy on Whop.",
  },
  {
    question: "Can I cancel Premium anytime?",
    answer:
      "Billing is on Whop. Cancel there. Trading involves risk. Results are not guaranteed.",
  },
];

export const HOMEPAGE_AUTHORITY_BLOCKS: {
  heading: string;
  paragraphs: string[];
}[] = [
  {
    heading: "TradeLocker desk for traders. Arsenals for prop firms.",
    paragraphs: [
      "Quicksilver is a TradeLocker risk desk. Live growth, journal, flatten, and academy do not require an E8 account. E8 Markets is an optional firm pack with a tracked signup link.",
      "Quant Protocol is TradeLocker Desktop and a separate Desk flag. Copy trading is a TradingView webhook stub until the alert JSON is wired. Quicksilver does not guarantee a pass, payout, or profit.",
    ],
  },
  {
    heading: "Prop firm challenge math that actually matches the rules",
    paragraphs: [
      "Most failed challenges are not “bad entries” alone — they are consistency breaches, oversized best days, or daily loss hits. Our free guides and tools focus on profit caps, risk per trade, and probability of survival under prop rules used by firms like FTMO, FundedNext, Apex, and Topstep.",
      "Start with the 7-Day Prop Firm Playbook launch page or the prop firm authority hub for firm-specific long-form guides. Free demos on the solutions pages let you test risk and RR ideas before you upgrade.",
    ],
  },
  {
    heading: "What the public pages cover",
    paragraphs: [
      "The public cluster is the TradeLocker bot, prop-account risk rules, SuperTrend and session strategy notes, and the six markets Quant Protocol is built around. Old chart-pattern guides were removed. They are not linked from here.",
      "Educational content only. Nothing here is financial advice or a promise of profits. Results are not guaranteed.",
    ],
  },
];

/** Cross-link set excluding the current path (for internal linking modules). */
export function moneyPagesExcept(currentPath: string): MoneyPageLink[] {
  const normalized =
    currentPath === "" ? "/" : currentPath.endsWith("/") && currentPath !== "/"
      ? currentPath.slice(0, -1)
      : currentPath;
  return MONEY_PAGES.filter((p) => p.href !== normalized);
}
