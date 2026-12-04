import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";
import { WHOP_LINKS } from "@/lib/whop";

const FILE = "src/lib/seo/articles/site.ts";

const base = {
  updated: UPDATED,
  sourceFile: FILE,
  minWords: 800,
} as const;

export const sitePages: SeoPage[] = [
  {
    ...base,
    path: "/academy",
    title: "Quicksilver Academy | TradeLocker Course",
    description:
      "Quicksilver Academy covers TradeLocker bot setup, sessions, and risk rules. The course lives on Whop with the community. Education only.",
    keyword: "Quicksilver Academy",
    h1: "Quicksilver Academy",
    kind: "course",
    showAffiliateLink: true,
    cta: "store",
    crumbs: crumbs({ name: "Academy", path: "/academy" }),
    intro: [
      "Quicksilver Academy is the course inside the Whop community. It explains how to install [Quant Protocol](/tradelocker-trading-bot) on TradeLocker Desktop, which session clocks the bot is built around, and how a daily loss limit ends a day before a strategy opinion gets a vote. It is education. It is not a signal room and not a promise that a prop challenge will be passed.",
      "The course sits next to the chats and the market notes on Whop. Opening a lesson does not place an order. Buying the bot does not enroll you in a university. You still choose the account, the size, and whether the bot is enabled.",
    ],
    sections: [
      {
        id: "covers",
        heading: "What the course covers",
        paragraphs: [
          "The first lessons are setup. TradeLocker Desktop is required. The web app does not run this marketplace bot. The course walks the same path as the [install guide](/tradelocker-trading-bot/install): confirm the desktop app, attach the bot to one symbol, and leave it off until the risk inputs match a loss you can name in account currency.",
          "Later lessons cover the ideas the bot actually uses. That is a [SuperTrend](/strategies/supertrend) filter, [Asia and New York sessions](/strategies/session-trading), and [levels](/strategies/level-based-trading) that are already on the chart. The [glossary](/glossary#supertrend) is the short definition list if a word is new. The course is the longer walk-through with the product in view.",
          "Risk lessons sit beside the strategy lessons on purpose. A trend rule without a daily loss cap is a story. The [prop firm trading](/prop-firm-trading) pages explain daily loss and position size in generic terms. Academy points at those pages. It does not replace the rule sheet of any firm you might use.",
        ],
      },
      {
        id: "where",
        heading: "Where you take it",
        paragraphs: [
          "Lessons, the Start Here guide, announcements, and the chats live on Whop. This website is the public map: what the course is, what it refuses to be, and where to buy. Checkout is the [Whop store](https://whop.com/quicksilver-algo/). Quicksilver does not charge the card on this domain.",
          "Community chats are General, Trade Ideas, Wins and Journals, and Bot Support. A chat message is a conversation. It is not an order and not a published track record. If a member posts a profit screenshot, that screenshot is their screenshot. It is not a Quicksilver result and it is not a forecast.",
        ],
      },
      {
        id: "not",
        heading: "What Academy is not",
        paragraphs: [
          "It is not a library of break-of-structure, order-block, or fair-value-gap lessons. That material was removed because it ranked for searches this product does not serve. Do not look for it under a new URL. The replacement topics are the [strategy cluster](/strategies) and the six [markets](/markets) Quant Protocol is built around.",
          "It is not a pass course. No lesson says a challenge will be passed if you finish the module. Firms change rules. Markets gap. Software can fail to send an order. The honest line is on every page: education and software only, results are not guaranteed.",
          "It is not mentorship. A course is the same material for every member. [1-on-1 mentorship](/mentorship) is two private 1-hour sessions for $179, paid once. A [custom bot](/custom-bots) is a build from $349. Academy does not write a private bot and does not sit on a call.",
        ],
      },
      {
        id: "with-bot",
        heading: "How it fits the bot and the briefs",
        paragraphs: [
          "Read the [bot pillar](/tradelocker-trading-bot) for instruments, pricing, and the desktop limit. Read Academy when you want the same facts taught as a course instead of a product page. Prices do not change between the two: $199 a month, or $1,499 for 12 months as one payment with no auto-renewal.",
          "Daily notes, when they exist, will follow the template on the [briefs](/briefs) index. None are published yet. Academy will not pretend a future brief is already a track record. A brief is a dated note about levels and news. A lesson is a standing explanation. Neither one is a buy or sell instruction.",
        ],
      },
      {
        id: "who",
        heading: "Who it is for",
        paragraphs: [
          "It fits a subscriber who will install TradeLocker Desktop and read the risk number before enabling the bot. It fits someone who wants the session and level vocabulary in one place, linked to [NAS100](/markets/nas100), [US30](/markets/us30), [gold](/markets/gold), [silver](/markets/silver), [USDCAD](/markets/usdcad), and [US Oil](/markets/us-oil).",
          "Skip it if you need a broker, a funded account, or a person to click for you. Skip it if you only have a phone browser and will not install the desktop app. The [FAQ](/faq) answers billing and platform questions in shorter form. The [about page](/about) says who builds the software.",
        ],
      },
      {
        id: "affiliates",
        heading: "Sharing the course",
        paragraphs: [
          "Educators who want to refer members use the [affiliate program](/affiliates). The rate is 30% of each payment while that member stays subscribed, paid through Whop. The rate is not an income target. Do not advertise Academy with a profit screenshot, a win rate, or a line that says a student will pass a challenge.",
          "The free Prop Firm Protocol on Whop is a checklist, not the course and not the bot. Linking it is fine. Calling it a pass kit is not. Promo rules are on the affiliate page. If a claim is banned there, it is banned in a course comment too.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot", label: "TradeLocker algo trading bot" },
      { href: "/tradelocker-trading-bot/install", label: "How to install the bot in TradeLocker Studio" },
      { href: "/strategies", label: "Strategies the course explains" },
      { href: "/briefs", label: "Market brief template" },
      { href: "/faq", label: "Billing and platform FAQ" },
    ],
    faqs: [
      {
        question: "Does Academy include the bot?",
        answer:
          "The course explains the bot. Access to Quant Protocol is a separate Whop plan at $199 a month or $1,499 for 12 months. Confirm what your Whop checkout includes before you assume both are in one click.",
      },
      {
        question: "Are there ratings or completion certificates?",
        answer:
          "No public rating and no certificate is offered. We do not invent review scores for the course.",
      },
      {
        question: "Is Academy financial advice?",
        answer:
          "No. It is education and software documentation. You can lose money trading. Quicksilver is not a broker or a prop firm.",
      },
    ],
  },
  {
    ...base,
    path: "/briefs",
    noindex: true,
    title: "Daily Market Briefs | Quicksilver",
    description:
      "The template for Quicksilver daily market briefs: title, date, instruments, levels, news, and bias. No brief is published on this site yet.",
    keyword: "daily market brief",
    h1: "Daily market briefs",
    kind: "collection",
    cta: "store",
    crumbs: crumbs({ name: "Briefs", path: "/briefs" }),
    intro: [
      "This page is the index and the template for Quicksilver daily market briefs. No brief is published here yet. When a note goes up, it will use the fields below so every day has the same shape: title, date, instruments, key levels, news, and bias.",
      "A brief is a dated observation. It is not a signal, not a track record, and not a reason to enable [Quant Protocol](/tradelocker-trading-bot) at a larger size. The bot does not read the brief and change its rules. You still decide whether it is on.",
    ],
    sections: [
      {
        id: "template",
        heading: "The template",
        paragraphs: [
          "Title names the session and the date in plain language, such as the New York open on a specific calendar day. The date is the trading day the note refers to, written so a reader six months later can tell it is old. An undated 'current bias' is not a brief. It is a stale opinion wearing a fresh headline.",
          "Instruments are chosen from the six markets the bot is built around: [NAS100](/markets/nas100), [US30](/markets/us30), [gold](/markets/gold), [silver](/markets/silver), [USDCAD](/markets/usdcad), and [US Oil](/markets/us-oil). A brief does not suddenly cover a seventh symbol because it was loud on social media.",
        ],
        bullets: [
          "Title and date, so the note cannot pretend to be timeless",
          "Instruments, limited to the markets we actually write about",
          "Key levels: prior high, prior low, or a session boundary already printed",
          "News that can gap those markets during the session in view",
          "Bias stated as a condition, with the condition that cancels it",
        ],
      },
      {
        id: "levels",
        heading: "Levels and news",
        paragraphs: [
          "A level in a brief is a price the market has already traded, not a private indicator value. The [level-based trading](/strategies/level-based-trading) page explains that limit. If a brief lists a level, a reader should be able to see that high or low on a chart without our software.",
          "News is named, not dramatized. A scheduled release can be a reason to stand down. It is not a forecast of the print. [US Oil](/markets/us-oil) inventory and US data that move [NAS100](/markets/nas100) are examples of clocks, not of calls. The brief says the clock exists. It does not say which way the number will surprise.",
        ],
      },
      {
        id: "bias",
        heading: "How bias is allowed to be written",
        paragraphs: [
          "Bias is a conditional sentence. 'If New York holds above the Asia high, the trend filter is still long' is a description of a rule. 'Buy now' is not a brief. The [session trading](/strategies/session-trading) page is the standing explanation of Asia and New York. A daily note only says what those clocks look like on that date.",
          "Bias expires. The next session can invalidate it. We will not edit yesterday's brief to match today's close. A wrong bias stays on the page with its date. That is how a reader can tell notes from marketing.",
        ],
      },
      {
        id: "empty",
        heading: "Why the index is empty",
        paragraphs: [
          "Publishing a stack of backdated posts to look active would be a fake archive. There is no Article entry for a brief that was not written. This index is a Collection page that describes the format. When the first real brief is published, it will be its own page, linked from here, with a real date.",
          "Until then, use the market pages for session behavior and the [strategy hub](/strategies) for the rules. The Whop community may discuss the day in chat. Chat is not this index. Do not treat a chat line as a published brief.",
        ],
      },
      {
        id: "bot",
        heading: "What a brief does not change",
        paragraphs: [
          "Quant Protocol stays a [TradeLocker algo trading bot](/tradelocker-trading-bot) with the same install path and the same prices: $199 a month or $1,499 for 12 months, one payment, no auto-renewal. A brief does not discount the bot and does not add a symbol.",
          "If you trade prop accounts, a brief is not permission to ignore a daily loss limit. Read [daily loss limits](/prop-firm-trading/daily-loss-limits) and the free Prop Firm Protocol before you treat a bias sentence as a green light. The protocol is a checklist. It is not a pass.",
        ],
      },
      {
        id: "read",
        heading: "How to read one when it exists",
        paragraphs: [
          "Check the date first. If it is not today's session, the levels are history. Check the instrument second. A gold note is not a NAS100 note. Check the cancel condition third. If that condition already printed, the bias is done even if the paragraph is still on the screen.",
          "Then decide yourself. Quicksilver does not hold your trading funds and does not place the order from this website. The [FAQ](/faq) covers what the software is. The [glossary](/glossary#session) defines the words a brief will reuse so the daily note can stay short.",
        ],
      },
    ],
    links: [
      { href: "/markets", label: "Markets the briefs will cover" },
      { href: "/strategies/session-trading", label: "Asia and New York session trading" },
      { href: "/strategies/level-based-trading", label: "How we use levels" },
      { href: "/academy", label: "Quicksilver Academy" },
      { href: "/tradelocker-trading-bot", label: "The bot the briefs do not auto-trade" },
    ],
    faqs: [
      {
        question: "Where are today's levels?",
        answer:
          "Nowhere on this site yet. No daily brief has been published. Do not infer a level from this template page.",
      },
      {
        question: "Will briefs include profit screenshots?",
        answer:
          "No. A brief lists instruments, levels, news, and a conditional bias. It is not a performance advertisement.",
      },
    ],
  },
  {
    ...base,
    path: "/glossary",
    title: "Trading Glossary | Quicksilver Algo",
    description:
      "Short definitions for SuperTrend, sessions, levels, drawdown, and the instruments Quant Protocol trades. One page, with anchors.",
    keyword: "trading glossary",
    h1: "Trading glossary",
    kind: "article",
    cta: "store",
    crumbs: crumbs({ name: "Glossary", path: "/glossary" }),
    intro: [
      "One page of short definitions for the words our articles use. Each term is an anchor, so a guide can link to [SuperTrend](/glossary#supertrend) or [a session](/glossary#session) without a pile of thin pages. If you want the long version, follow the link to the full article.",
      "These are working definitions for [Quant Protocol](/tradelocker-trading-bot), not a dictionary of every trading slang term. Break of structure, order blocks, and fair value gaps are not entries here. That material was removed on purpose. Use the anchors on this page from other articles instead of expecting a separate URL per word. Each heading below is the anchor. Link the heading, not a new thin page.",
    ],
    sections: [
      {
        id: "supertrend",
        heading: "SuperTrend",
        paragraphs: [
          "SuperTrend is a trailing filter that flips when price crosses a band built from average true range. Traders use the flip as a trend label: one side is 'with the move,' the other side is 'the move failed.' It is not a promise that the next flip will pay. Quicksilver does not publish a magic length on the public site. The [SuperTrend page](/strategies/supertrend) explains the idea without turning a setting into a product claim.",
        ],
      },
      {
        id: "session",
        heading: "Session",
        paragraphs: [
          "A session is a clock window when a market tends to be more active. We write about the Asia open and the New York open. Asia often builds a range. New York often decides whether that range holds. London matters as context for gold and for the handoff into New York. It is not a separate Quicksilver system. See [session trading](/strategies/session-trading).",
        ],
      },
      {
        id: "level",
        heading: "Level",
        paragraphs: [
          "A level here means a prior high, a prior low, or a session boundary the chart already printed. You should be able to see it without a private feed. It is not an order block and not a hidden liquidity pool. The [level-based setups](/strategies/level-based-trading) page is the longer note. Briefs, when published, will only cite this kind of level.",
        ],
      },
      {
        id: "adx",
        heading: "ADX, DI, and squeeze",
        paragraphs: [
          "ADX is a trend-strength reading. DI lines compare upward and downward movement. A squeeze describes a compression that traders watch for a later expansion. An ADX value above 25 is a textbook illustration, not a Quicksilver rule and not a setting inside Quant Protocol that we are publishing. The [ADX page](/strategies/adx-squeeze) keeps that line bright.",
        ],
      },
      {
        id: "drawdown",
        heading: "Drawdown",
        paragraphs: [
          "Drawdown is the decline from a peak in the account, measured in money or in percent, until a new peak. A strategy can be fine over a year and still show a drawdown that breaks a prop rule in a week. Quant Protocol does not cap your firm's drawdown for you. You have to know the number before you enable the bot. Start at [prop firm trading](/prop-firm-trading).",
        ],
      },
      {
        id: "daily-loss",
        heading: "Daily loss limit",
        paragraphs: [
          "A daily loss limit is the loss, usually from the day's start, that ends trading for that day under a firm or personal rule. It is different from a single trade stop. Several small losses can hit it. The [daily loss page](/prop-firm-trading/daily-loss-limits) is the practical version. The bot does not know your firm's number unless you respect it yourself.",
        ],
      },
      {
        id: "position-size",
        heading: "Position size",
        paragraphs: [
          "Position size is how much you trade. Cash at risk is size times the stop distance, in account currency. A wide stop on gold is not the same cash risk as a tight stop on NAS100 at the same 'lot.' We do not publish a safe lot. The arithmetic is on the [position sizing](/prop-firm-trading/position-sizing) page.",
        ],
      },
      {
        id: "instruments",
        heading: "Instruments we name",
        paragraphs: [
          "[NAS100](/markets/nas100) and [US30](/markets/us30) are US index products with a cash session and a shared equity bet if you trade both. [Gold](/markets/gold) (XAUUSD) and [silver](/markets/silver) (XAGUSD) are metals; silver often exaggerates gold and should not copy gold's size. [USDCAD](/markets/usdcad) has two economic calendars. [US Oil](/markets/us-oil) has an inventory print worth standing down for. The [markets hub](/markets) is the map.",
        ],
      },
      {
        id: "tradelocker",
        heading: "TradeLocker, bot, and EA",
        paragraphs: [
          "TradeLocker is the platform. Quant Protocol is a bot installed in TradeLocker Desktop, not in the web app. An Expert Advisor is a MetaTrader file. This bot is not an .ex4 or .ex5, and a MetaTrader set file does not load here. The comparison is [TradeLocker bots versus MT4 and MT5 EAs](/tradelocker-trading-bot/vs-mt4-mt5).",
        ],
      },
      {
        id: "affiliate",
        heading: "Affiliate commission",
        paragraphs: [
          "The Quicksilver affiliate program pays 30% of each payment while the referred member stays subscribed. Whop tracks and pays it. Thirty percent is a rate. It is not a salary and not an estimate of monthly income. The old site referral that paid a small fixed reward is off. Details are on the [affiliate page](/affiliates).",
        ],
      },
    ],
    links: [
      { href: "/strategies/supertrend", label: "SuperTrend explained" },
      { href: "/strategies/session-trading", label: "Session trading" },
      { href: "/glossary#level", label: "Level, on this page" },
      { href: "/prop-firm-trading", label: "Prop firm rules, without a pass promise" },
      { href: "/tradelocker-trading-bot", label: "Quant Protocol" },
    ],
    faqs: [
      {
        question: "Why is there only one glossary page?",
        answer:
          "One useful definition per term, on one URL, beats hundreds of thin pages that repeat the same sentence. Anchors keep the links specific.",
      },
      {
        question: "Where is break of structure?",
        answer:
          "It is not in this glossary. Those guides were removed. They are not coming back under a new slug.",
      },
    ],
  },
  {
    ...base,
    path: "/mentorship",
    title: "1-on-1 Trading Mentorship | 2 Sessions for $179",
    description:
      "Two private 1-hour sessions for $179, one payment. Book your own times after checkout. Not a subscription.",
    keyword: "trading mentorship",
    h1: "1-on-1 trading mentorship",
    kind: "service",
    cta: "mentorship",
    crumbs: crumbs({ name: "Mentorship", path: "/mentorship" }),
    intro: [
      "1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions. You book each session at a time you choose. The booking link is sent after checkout on Whop. It is not a weekly plan and not a subscription. A person looks at your process: the session you trade, the size you use, and whether the [TradeLocker bot](/tradelocker-trading-bot) is installed the way you think it is. It is not a custom build and not a service that places trades for you.",
      "Quicksilver does not promise that two hours of review will make the account green, pass a challenge, or replace a written risk rule. Education only. You can still lose money.",
    ],
    sections: [
      {
        id: "sessions",
        heading: "What the two sessions are for",
        paragraphs: [
          "Bring the questions a course cannot see. Which symbol is on the chart. Whether TradeLocker Desktop is actually open. What the daily loss is in money. What you did after a stop, besides moving the next one. The review is about those facts. It is not a live call that shouts entries.",
          "You should be able to state the stop distance and the cash at risk before the call. If that sentence is missing, the sessions are about building it, not about adding a second strategy. The [position sizing](/prop-firm-trading/position-sizing) page is the arithmetic we will point you at.",
        ],
      },
      {
        id: "not-build",
        heading: "What mentorship does not include",
        paragraphs: [
          "It does not write a bot. A rule you want coded is a [custom TradeLocker bot](/custom-bots), from $349, and it starts as an inquiry. The [development guide](/tradelocker-trading-bot/custom-development) explains that process. Buying mentorship does not start a build, and buying a build does not include these two sessions.",
          "It does not include a funded account, a broker introduction, or a firm recommendation. We do not list prop firms here. If you already have a rule sheet, the [prop firm trading](/prop-firm-trading) pages help you read daily loss and drawdown. Mentorship will not guarantee you stay inside them.",
          "It does not include profit screenshots, a win rate, or a claim about income. If someone selling a seat to this program adds those claims, they are breaking the [affiliate rules](/affiliates) as well as the product description.",
        ],
      },
      {
        id: "price",
        heading: "Price and the setup session",
        paragraphs: [
          "Mentorship alone is $179 one-time on Whop for two private 1-hour sessions. You pick the times. The booking link arrives after checkout. That charge does not renew. Quant Protocol + Setup & Guidance Session is a different product: $297 today, which is $199 for the first month of Quant Protocol plus $98 for one private 1-hour setup and guidance session. After that, Quant continues at $199 every 30 days unless you cancel on Whop. The $98 hour is setup guidance, not these two mentorship sessions. It is not a lifetime plan and not a discount that repeats.",
          "Quant Protocol by itself remains $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal. Read the [pricing page](/pricing) for the same numbers next to the buttons. This website does not charge the card.",
        ],
      },
      {
        id: "fit",
        heading: "Who should buy it",
        paragraphs: [
          "Buy the two sessions if you already use, or are about to use, the bot and you want a person to check the setup against your own rules. Buy them if you keep breaking a daily loss you wrote down and you want that habit reviewed. The [Academy](/academy) course is the shared version of the explanations. Start there if you have not read the install path.",
          "Skip it if you want someone else to be responsible for the account. Skip it if you want a new indicator invented on the call. Skip it if you will not install TradeLocker Desktop. The bot does not run in the browser, and a review cannot install it on a machine we cannot see.",
        ],
      },
      {
        id: "prepare",
        heading: "How to show up",
        paragraphs: [
          "Write three lines before you pay: the symbol, the session you intend to leave enabled, and the daily loss in account currency. If you trade more than one of NAS100, US30, gold, silver, USDCAD, or US Oil, say whether that daily loss is shared. Two charts can double a loss that looked small on each one.",
          "Have TradeLocker Desktop available if the question is 'why is the bot not on the chart.' Web-only screenshots will not answer that. The [install page](/tradelocker-trading-bot/install) is the checklist. Mentorship assumes you have tried it or are looking at it together, not that we remote into your computer.",
        ],
      },
      {
        id: "after",
        heading: "After the two sessions",
        paragraphs: [
          "You leave with notes on your process. You do not leave with a new guarantee, and you do not leave with Quant Protocol unless you bought that separately. There is nothing to cancel on the $179 charge, because it does not renew. Quicksilver staff cannot see your Whop receipt from this website's login. Billing questions go to Whop and, if you are stuck, to the address on the [support page](/support).",
          "If the sessions show that you need different rules than Quant Protocol ships, send a [custom bot inquiry](/custom-bots#inquiry) instead of expecting another call to write the code. If they show that the shipped bot already matches, do not pay for a rebuild of the same idea. The [bot pillar](/tradelocker-trading-bot) is the product description to compare against.",
        ],
      },
    ],
    links: [
      { href: "/pricing", label: "Pricing for mentorship, the bot, and setup guidance" },
      { href: "/custom-bots", label: "Custom bots, a different offer" },
      { href: "/tradelocker-trading-bot/install", label: "Install the bot before the review" },
      { href: "/academy", label: "Academy, if you want the course instead" },
      { href: "/faq", label: "FAQ on billing and risk" },
    ],
    faqs: [
      {
        question: "Will you tell me what to buy and sell?",
        answer:
          "No. The review covers process, size, and setup. It is not a signal service and not financial advice.",
      },
      {
        question: "Does mentorship grant the bot?",
        answer:
          "Mentorship is two private 1-hour sessions for $179, paid once. It does not include the bot. Quant Protocol is $199 every 30 days or $1,499 for 12 months. Quant Protocol + Setup & Guidance Session is $297 today ($199 for the first month plus $98 for one setup hour), then $199 every 30 days. That hour is not these two sessions.",
      },
    ],
  },
  {
    ...base,
    path: "/custom-bots",
    title: "Custom TradeLocker Bots from $349",
    description:
      "Request a custom TradeLocker bot from $349. The inquiry form is on this page. Delivery is software, not a profit promise.",
    keyword: "custom TradeLocker bot",
    h1: "Custom TradeLocker bots",
    kind: "service",
    cta: "custom",
    crumbs: crumbs({ name: "Custom bots", path: "/custom-bots" }),
    intro: [
      "This page is the offer. A custom TradeLocker bot starts at $349 and begins as an inquiry, not a checkout. The form is below. The [development guide](/tradelocker-trading-bot/custom-development) explains how a job is scoped. Read that if you want the process. Stay here if you are ready to describe the bot.",
      "You are buying a build against a written brief, delivered so it can run in TradeLocker Desktop. You are not buying a profit, a challenge pass, or Quicksilver's company. Most people who write in do not need a custom bot. They need [Quant Protocol](/tradelocker-trading-bot), which already trades a SuperTrend filter, Asia and New York sessions, and levels on six instruments.",
    ],
    sections: [
      {
        id: "offer",
        heading: "The offer",
        paragraphs: [
          "The floor is $349. Many briefs cost more once the rules are specific. We confirm the price in email before build time is spent. There is no add-to-cart button and no auto-renewal, because this is not a subscription. Quant Protocol's $199 a month and $1,499 for 12 months are the product we already ship. Custom work is a different invoice.",
          "Delivery means the bot can be installed and checked in TradeLocker Desktop, the same place Quant Protocol is installed. It does not mean we sit on your account, and it does not mean a MetaTrader file. [TradeLocker bots are not MT4 or MT5 EAs](/tradelocker-trading-bot/vs-mt4-mt5). Say that in the brief so we do not both pretend a set file will convert.",
        ],
      },
      {
        id: "bring",
        heading: "What to put in the form",
        paragraphs: [
          "Name the symbol or symbols. Name the session. Name the stop in words a stranger can test: what ends the trade, what happens at the session close, and what should happen if the platform rejects the order. A screenshot of an old inputs tab is a clue, not a specification.",
          "Name the daily loss you need the operator to respect. We will not invent a safe lot for you. If the brief says 'make it pass a challenge,' it is not a brief we will quote. Firms differ, and we do not sell a pass. The [prop pages](/prop-firm-trading) are the education. They are not a spec for a magic bot.",
        ],
      },
      {
        id: "refuse",
        heading: "Jobs we will not take",
        paragraphs: [
          "We will not quote a bot whose marketing plan is a win rate, a profit screenshot, or an income claim. We will not hide drawdown in the description. We will not rebuild a news-spike scalper or a grid and then let the page call it Quant Protocol. If your rules are already SuperTrend, those sessions, and those levels, buy the shipped bot.",
          "We will not take a request to resurrect break-of-structure or order-block products. That library is gone. A custom job is your rules for TradeLocker, not a revival of the old SEO site.",
        ],
      },
      {
        id: "versus",
        heading: "Custom work versus the other products",
        paragraphs: [
          "[Mentorship](/mentorship) is $179 one-time for two private 1-hour sessions. It does not write code. [Academy](/academy) is the shared course on Whop. The [affiliate program](/affiliates) pays 30% recurring when you refer a member to a subscription. A custom build is none of those. If you want to refer people to the public Quant plan, use the affiliate link. Do not resell a custom bot as your own product unless the quote says you can.",
          "Support after delivery is email, listed on the [support page](/support). 'Does this differ from the brief' is the question we can answer. 'Can you make this week green' is not. Keep the brief, the quote, and the test notes in one thread.",
        ],
      },
      {
        id: "form-notes",
        heading: "How the inquiry works",
        paragraphs: [
          "Submit the form on this page. You will get an email reply, not an instant license key. If email is easier than the form, use the address on the support page and include the same facts. We say yes, no, or 'not at $349.' Silence is not a yes.",
          "Approving the quote is what starts the build. Paying $349 in your head does not. Until that email exists, you have a conversation, not a contract. Subscription billing is described on the [refund page](/refund). A custom job's payment terms will be in the quote, not copied from the $199 renewal.",
        ],
      },
      {
        id: "after",
        heading: "After you send it",
        paragraphs: [
          "If we decline, the usual reason is that Quant Protocol already does the job or that the rules cannot be stated as software. Read the [bot page](/tradelocker-trading-bot) before you rewrite the brief into a longer version of the same wish. Adding adjectives does not make a forecast into a specification.",
          "If we accept, you still install and run the result on your machine, on your account, at your broker or firm. Quicksilver does not hold trading funds. The [about page](/about) says what the company is. The form below is the only call to action that matters on this URL.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot/custom-development", label: "How custom development is scoped" },
      { href: "/tradelocker-trading-bot", label: "The bot we already ship" },
      { href: "/mentorship", label: "Mentorship, if you need a review instead" },
      { href: "/pricing", label: "Subscription prices, separate from this quote" },
    ],
    faqs: [
      {
        question: "Can I buy a custom bot from the pricing buttons?",
        answer:
          "No. Pricing buttons open Whop for Quant Protocol, the two mentorship sessions, the setup session, and the free protocol. Custom work is the inquiry form on this page.",
      },
      {
        question: "Do you guarantee the bot will be profitable?",
        answer:
          "No. You get software built to a written brief. Trading can lose money. Results are not guaranteed.",
      },
    ],
  },
  {
    ...base,
    path: "/faq",
    title: "FAQ | TradeLocker Bot and Whop Billing",
    description:
      "Answers on the TradeLocker bot, Whop billing, the 30% affiliate program, refunds, and risk. Education and software only.",
    keyword: "TradeLocker bot FAQ",
    h1: "Questions on the bot, billing, and risk",
    kind: "faq",
    cta: "store",
    crumbs: crumbs({ name: "FAQ", path: "/faq" }),
    intro: [
      "Short answers about [Quant Protocol](/tradelocker-trading-bot), TradeLocker, Whop billing, the affiliate program, and risk. Longer pages exist for install, prop rules, and strategies. This page is the index of the questions we are asked before someone pays.",
      "Nothing here is financial advice. Quicksilver is not a broker or a prop firm. Trading can lose money. If a sentence sounds like a promise of profit, it does not belong on this site.",
    ],
    sections: [
      {
        id: "bot",
        heading: "The bot and TradeLocker",
        paragraphs: [
          "Quant Protocol runs in TradeLocker Desktop. The web app cannot run it. There is no second installer hosted as a random download on this website. The path is the [install guide](/tradelocker-trading-bot/install). If you are coming from MetaTrader, read [TradeLocker versus MT4 and MT5](/tradelocker-trading-bot/vs-mt4-mt5) before you look for an .ex5 file.",
          "The instruments are NAS100, US30, gold, silver, USDCAD, and US Oil. The ideas are SuperTrend, Asia and New York sessions, and levels. Those words are defined in the [glossary](/glossary#supertrend) and taught in the [strategy hub](/strategies). We do not publish internal numeric presets as marketing numbers.",
        ],
      },
      {
        id: "billing",
        heading: "Billing on Whop",
        paragraphs: [
          "This website does not charge the card. Quant Protocol is $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal. 1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions you book yourself. Quant Protocol + Setup & Guidance Session is $297 today ($199 for the first month plus $98 for one private 1-hour setup and guidance session), then $199 every 30 days. The [pricing page](/pricing) lists the same figures next to the Whop buttons.",
          "Cancel a renewal on Whop. The $179 mentorship charge does not renew. A login on quicksilveralgo.com does not cancel a Whop membership. Receipts and payment method live in Whop. If a charge looks wrong, start with the Whop receipt, then email the address on the [support page](/support) with that receipt. The [refund page](/refund) explains that this site cannot refund a card.",
        ],
      },
      {
        id: "affiliate",
        heading: "The 30% affiliate program",
        paragraphs: [
          "Join on the [Whop affiliate page](" + WHOP_LINKS.affiliate + "), share your link, and earn 30% of each payment while the referred member stays subscribed. That is the rate. It is not an estimate of what you will earn. The old site program that paid a small fixed reward is off and does not pay. Read the [affiliate program](/affiliates) before you write a promo.",
          "You may describe the products and the price. You may not promise profits, income, or a passed challenge. The free Prop Firm Protocol pays no commission because it is free. Subscription products are the ones the 30% applies to, for as long as that member stays subscribed.",
        ],
      },
      {
        id: "risk",
        heading: "Risk, prop firms, and refunds of hope",
        paragraphs: [
          "The bot can lose. A good week does not change the next week. We do not publish a win rate. We do not show profit screenshots as proof. If you use a prop account, their daily loss and drawdown rules can end the account even when you like the strategy. Start at [prop firm trading](/prop-firm-trading). We do not name a firm and we do not guarantee a pass.",
          "The free Prop Firm Protocol is a checklist on Whop. It is not the bot and not a pass kit. Custom bots, from $349, are an inquiry on the [custom bots page](/custom-bots). They are not a hidden tier of the $199 plan.",
        ],
      },
      {
        id: "account",
        heading: "Site login versus Whop",
        paragraphs: [
          "A Quicksilver account still exists for people who use the dashboard. Buying on Whop is what grants the paid subscription that the site recognizes, by email match, after Whop tells us. The dashboard is not the public product page. The public product page is the [bot pillar](/tradelocker-trading-bot).",
          "Forgot a site password? Use the forgot-password page. That flow does not reset your Whop password. They are different logins. Community, course, and briefs access are on Whop, described on the [Academy](/academy) page.",
        ],
      },
      {
        id: "removed",
        heading: "Pages that are gone",
        paragraphs: [
          "Old guides aimed at unrelated chart-pattern searches return 'gone.' They are not redirected onto the bot, because those queries are not this product. The [prop firm](/prop-firm-trading) and bot URLs are the replacements for the pages that actually sold those topics. If a bookmark 404s or says the page was removed, use the navigation. Do not hunt for a break-of-structure article.",
          "The [about page](/about) says who builds the software. The [glossary](/glossary) defines the words. If your question is not here, email support rather than assuming a retired page still describes the offer.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot", label: "TradeLocker algo trading bot" },
      { href: "/pricing", label: "Pricing" },
      { href: "/affiliates/faq", label: "Affiliate FAQ" },
      { href: "/refund", label: "Refunds" },
      { href: "/support", label: "Email support" },
    ],
    faqs: [
      {
        question: "Does Quant Protocol run on TradeLocker Web?",
        answer:
          "No. Install TradeLocker Desktop. The web app does not run this bot. The install guide is the click-path.",
      },
      {
        question: "What does Quant Protocol cost?",
        answer:
          "$199 per month, or $1,499 for 12 months as one payment with no auto-renewal. Both are on Whop.",
      },
      {
        question: "What is the 12-month plan?",
        answer:
          "One payment of $1,499 that covers 12 months. It does not auto-renew into another charge. It is not twelve separate affiliate checks and not a lifetime license.",
      },
      {
        question: "What is included in mentorship?",
        answer:
          "Two private 1-hour sessions for $179, paid once. You book the times after checkout. It is not a custom bot and not someone placing trades for you. The $297 offer is separate: the first month of Quant Protocol plus one setup and guidance session, then $199 every 30 days.",
      },
      {
        question: "How do custom bots work?",
        answer:
          "You send a written brief from the custom bots page. The floor is $349. We quote before building. There is no checkout button and no profit guarantee.",
      },
      {
        question: "How does the affiliate program pay?",
        answer:
          "Whop pays 30% of each payment while your referral stays subscribed. We do not estimate your income. Promo claims cannot promise profits or passed challenges.",
      },
      {
        question: "Is the old referral program still paying?",
        answer:
          "No. The site referral program is off. It does not pay the old fixed reward and it does not cash out balances.",
      },
      {
        question: "Will the bot pass a prop firm challenge?",
        answer:
          "No. Nothing we sell is a pass. You can breach a daily loss or a drawdown rule, and you can lose money. Read the prop firm trading pages and your own rule sheet.",
      },
      {
        question: "Which markets does the bot cover?",
        answer:
          "NAS100, US30, gold (XAUUSD), silver (XAGUSD), USDCAD, and US Oil. Each has a market page. The bot is not a scanner for every symbol on the platform.",
      },
      {
        question: "Where do refunds happen?",
        answer:
          "Billing is on Whop. Read the refund page, then use your Whop receipt if you write to support. This site does not charge the card.",
      },
      {
        question: "Is this financial advice?",
        answer:
          "No. Quicksilver sells education and software. We are not a broker, not a prop firm, and not an adviser. Results are not guaranteed.",
      },
      {
        question: "What is the free Prop Firm Protocol?",
        answer:
          "A free checklist on Whop. It is not Quant Protocol and it does not pay an affiliate commission. It does not guarantee a challenge result.",
      },
    ],
  },
  {
    ...base,
    path: "/about",
    title: "About Quicksilver Algo Systems",
    description:
      "Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot, plus academy, briefs, and mentorship. Sold on Whop.",
    keyword: "Quicksilver Algo Systems",
    h1: "About Quicksilver Algo Systems",
    kind: "article",
    cta: "store",
    crumbs: crumbs({ name: "About", path: "/about" }),
    intro: [
      "Quicksilver Algo Systems builds [Quant Protocol](/tradelocker-trading-bot), a TradeLocker trading bot, and the pages around it: strategies, market notes, a course, and optional mentorship. The company is software and education. It is not a broker, not a prop firm, and not a fund.",
      "Ty Fugate, known publicly as TyFuGotchu, is the founder. The public profiles linked from the organization markup are his X, YouTube, and Instagram accounts, plus the Whop store where the products are sold. A TradeLocker marketplace listing will be added when the exact URL is confirmed. We do not guess that link. Until that listing is confirmed, the store on Whop is the checkout.",
    ],
    sections: [
      {
        id: "builds",
        heading: "What we build",
        paragraphs: [
          "Quant Protocol is the bot. It runs on TradeLocker Desktop, not TradeLocker Web. It is aimed at NAS100, US30, gold, silver, USDCAD, and US Oil, using a SuperTrend filter, Asia and New York sessions, and levels you can see on a chart. The price is $199 a month, or $1,499 for 12 months as one payment with no auto-renewal.",
          "Around the bot we publish the [strategy cluster](/strategies), the [market pages](/markets), the [glossary](/glossary), and [Quicksilver Academy](/academy) on Whop. [Daily briefs](/briefs) have a template and no published issues yet. We would rather show an empty index than a fake archive.",
        ],
      },
      {
        id: "sells",
        heading: "What we sell, and where",
        paragraphs: [
          "Buying happens on Whop. That includes the bot at $199 every 30 days or $1,499 for 12 months, mentorship at $179 for two sessions, Quant Protocol + Setup & Guidance Session at $297 today then $199 every 30 days, and the free Prop Firm Protocol. [Custom bots](/custom-bots) start at $349 and use an inquiry form, not a checkout. The [pricing page](/pricing) repeats the numbers so you do not have to hunt.",
          "The affiliate program is also Whop. The rate is 30% of each payment while the referral stays subscribed. We state the rate and we do not estimate a person's income. Rules for promos are on the [affiliate page](/affiliates).",
        ],
      },
      {
        id: "does-not",
        heading: "What we do not do",
        paragraphs: [
          "We do not hold customer trading funds, open brokerage accounts, or pay trading profits. Your broker or firm sets spreads, lot steps, and rule sheets. We do not recommend a prop firm on these pages, and we do not claim a challenge will be passed.",
          "We do not publish win rates or profit screenshots as marketing. We do not sell a lifetime plan. An old schema value for a lifetime tier can still exist in software history. It is not an offer. We do not run the old site referral that paid a small fixed reward.",
          "We do not teach break-of-structure setups on this site anymore. Those pages were removed because they answered a different search. They stay gone. Pointing them at the bot would attach the wrong query to Quant Protocol.",
        ],
      },
      {
        id: "people",
        heading: "How to talk to us",
        paragraphs: [
          "Product questions go to the email on the [support page](/support). Billing questions start on Whop, because that is where the receipt is. A site login is for the account area. It is not the store and it is not a trading account.",
          "If you are writing about a custom bot, use the form on the custom bots page and include the symbol, the session, the stop, and the daily loss. If you are writing about mentorship, the [mentorship page](/mentorship) is the offer: two sessions, not a build.",
        ],
      },
      {
        id: "risk",
        heading: "The line we repeat",
        paragraphs: [
          "Education and software only. Not financial advice. Trading carries substantial risk. Results are not guaranteed. That sentence is in the footer because it applies to the bot, the course, the briefs, and the calls. A friendly page does not cancel it.",
          "Read the [FAQ](/faq) if you want the short version of billing and platform limits. Read the [legal notice](/legal) for the same facts in policy language. The terms page is still a draft waiting on the owner. Privacy and refund are published as the site text.",
        ],
      },
      {
        id: "next",
        heading: "Where to go from here",
        paragraphs: [
          "If you want the product, start at the [TradeLocker trading bot](/tradelocker-trading-bot) page and then the install guide. If you want to see whether the ideas match you, start at [strategies](/strategies) and the market that you already trade. If you want the free checklist for prop rules, get the Prop Firm Protocol on Whop. It is free, and it is not a pass.",
          "If you teach or publish and you want to refer members, the affiliate program is the path. Describe the price and the desktop requirement. Leave the income claims out. That is the whole company in one paragraph: a bot, a course, a rate, and a refusal to promise results.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot", label: "Quant Protocol, the TradeLocker bot" },
      { href: "/academy", label: "Quicksilver Academy" },
      { href: "/pricing", label: "Pricing on Whop" },
      { href: "/affiliates", label: "30% recurring affiliate program" },
      { href: "/support", label: "Support" },
    ],
    faqs: [
      {
        question: "Who owns Quicksilver Algo Systems?",
        answer:
          "Ty Fugate (TyFuGotchu) is the founder. The company sells education and software under the Quicksilver Algo name.",
      },
      {
        question: "Do you custody my trading account?",
        answer:
          "No. You trade at your own broker or firm, inside TradeLocker. We do not hold those funds and we do not pay profits.",
      },
    ],
  },
];
