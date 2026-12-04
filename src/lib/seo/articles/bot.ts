import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";

const FILE = "src/lib/seo/articles/bot.ts";

export const botPages: SeoPage[] = [
  {
    path: "/tradelocker-trading-bot",
    title: "TradeLocker Algo Trading Bot | Setup & Price",
    description:
      "Set up Quant Protocol, a TradeLocker algo trading bot. Instruments, risk controls, and pricing: $199/30 days or $1,499 for 12 months.",
    keyword: "TradeLocker algo trading bot",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "TradeLocker algo trading bot",
    kind: "software",
    crumbs: crumbs({ name: "Trading bot", path: "/tradelocker-trading-bot" }),
    showAffiliateLink: true,
    minWords: 1500,
    cta: "store",
    intro: [
      "Quant Protocol is Quicksilver Algo Systems' [TradeLocker algo trading bot](/tradelocker-trading-bot). It runs inside TradeLocker Desktop. Quicksilver does not hold your trading funds, and it is not a broker or a prop firm.",
      "This page is the setup and pricing guide: what the bot is, which markets it is built around, how risk controls fit in, and what $199 a month or $1,499 for 12 months actually buys. Education and software only. Nothing here is a promise of profit.",
    ],
    sections: [
      {
        id: "what-it-is",
        heading: "What Quant Protocol is",
        paragraphs: [
          "A TradeLocker bot is a set of rules that can place, manage, and close orders from inside the TradeLocker platform. Quant Protocol is that kind of software. You connect it to a TradeLocker account you already have. The broker or prop firm still holds the account. Quicksilver sells the bot and the education around it.",
          "The current product is one bot, Quicksilver Quant Protocol. More bots are being built and will be included for the same subscribers when they are released. There is no separate $39 tier, no lifetime plan for sale, and no old site referral credit. Billing is on Whop.",
          "The style is trend-following, not a promise that every session will trend. The working tools are a [SuperTrend](/strategies/supertrend) filter, [session opens](/strategies/session-trading) in Asia and New York, and [levels](/strategies/level-based-trading) the market has already printed. If those words are new, the strategy cluster explains them without turning this page into a signal service.",
        ],
      },
      {
        id: "how-it-runs",
        heading: "How a TradeLocker bot actually runs",
        paragraphs: [
          "TradeLocker is the charting and execution platform. Quant Protocol is installed from the TradeLocker side, on the desktop app. The web version of TradeLocker does not run this marketplace bot. If you only have a browser tab open, the bot is not in the workspace yet. The install guide covers that limit in plain steps: [how to install a bot in TradeLocker Studio](/tradelocker-trading-bot/install).",
          "Once it is on, the bot can only do what the account allows. A prop firm may block certain symbols, cap lot size, or flatten you at a daily loss. A broker may widen spreads around news. The bot does not override those rules. If the platform rejects an order, the order is rejected. That is a feature of the account, not a bug you can click past.",
          "You still choose the account. Quicksilver does not open brokerage accounts and does not pay trading profits. If you want a human to look at your process, that is a separate product: [1-on-1 mentorship](/mentorship) at $179 for two private sessions, paid once. If you want a bot specified for one market or one rule set, that is a [custom TradeLocker bot](/custom-bots), from $349, and it starts as an inquiry rather than a checkout.",
        ],
      },
      {
        id: "markets",
        heading: "Markets the bot is built around",
        paragraphs: [
          "Quant Protocol is aimed at six instruments: [NAS100](/markets/nas100), [US30](/markets/us30), [gold (XAUUSD)](/markets/gold), [silver (XAGUSD)](/markets/silver), [USDCAD](/markets/usdcad), and [US Oil](/markets/us-oil). Each page covers the session, the drivers, and the kind of news that moves that market. The bot is not a scanner for every symbol on the platform.",
          "Index products such as NAS100 and US30 spend a lot of their range in the New York cash session. Gold and silver care about the dollar, real yields, and scheduled macro releases. USDCAD cares about both dollars and oil. US Oil cares about inventories and the New York energy hours. A trend filter that ignores the session will take trades when the book is thin. That is why session rules sit next to SuperTrend, not underneath it as an afterthought.",
          "The [markets hub](/markets) is the map. Daily notes, when they are published, will live on the [briefs](/briefs) index. No brief is published yet. The template is there so later notes stay in one shape: title, date, instruments, levels, news, and bias.",
        ],
      },
      {
        id: "strategy",
        heading: "Strategy style, without the folklore",
        paragraphs: [
          "SuperTrend is a trailing trend tool. It flips when price closes far enough against the current direction. It does not know why the market moved. Used alone, it will flip in a choppy session and give the account a series of small losses. Quant Protocol treats it as a direction filter, then asks whether the session and the nearby level agree.",
          "Asia open and New York open are clocks, not magic. Asia often sets a range. New York often decides whether that range breaks or fails. A level is a prior high, low, or session boundary that traders can see without a private feed. The [strategies hub](/strategies) walks through SuperTrend, trend-following versus scalping, session trading, level-based setups, and the ADX and squeeze tools people use to tell a trend from a pause.",
          "None of that is a win-rate claim. A ruleset can be coherent and still lose money for weeks. Backtests on one symbol are not a forecast. If a page on the wider internet promises a pass, a payout, or a fixed monthly return from this bot, it is not our page.",
        ],
      },
      {
        id: "setup",
        heading: "Setup, in the order that matters",
        paragraphs: [
          "Start with the account, not the indicator. Confirm you can log in to TradeLocker Desktop with the same credentials the broker or firm gave you. Confirm the symbols you care about are actually on that account. A NAS100 bot is useless on an account that only lists forex.",
          "Then install. The [install page](/tradelocker-trading-bot/install) is the click-path: desktop app, marketplace or Studio entry for the bot, attach it to a chart, and leave it off until the inputs match the risk you can survive. Turn it on only after you can state the daily loss in money, not in a feeling.",
          "If you have used MetaTrader for years, read [TradeLocker bots versus MT4 and MT5 EAs](/tradelocker-trading-bot/vs-mt4-mt5) before you assume an old set file will map across. The words Expert Advisor and bot are cousins, not copies. TradeLocker does not load an .ex5 file.",
        ],
      },
      {
        id: "risk",
        heading: "Risk controls that have to exist before the bot does",
        paragraphs: [
          "The bot can send orders. It cannot feel a bad day. The controls that matter are the ones the account will enforce even if the software misbehaves: a daily loss limit, a max drawdown, a maximum position size, and a time when you shut it off. On a prop account those numbers are often written by the firm. On a personal account you have to write them yourself.",
          "Position size is the lever. A SuperTrend flip on gold with a wide stop is a different trade from the same flip on NAS100 with a tight stop. If you do not convert the stop distance into a cash loss before the order, the bot is choosing size by accident. The [position sizing page](/prop-firm-trading/position-sizing) shows the arithmetic without a funded-account fantasy.",
          "[Daily loss limits](/prop-firm-trading/daily-loss-limits) are the other hard stop. Many evaluations end because one session exceeded a loss cap, not because the strategy had no edge over a year. Quant Protocol does not raise that cap. If you trade prop accounts, start at the [prop firm trading](/prop-firm-trading) pillar and the free Prop Firm Protocol on Whop. The protocol is a lead magnet and a checklist. It is not a pass.",
        ],
      },
      {
        id: "pricing",
        heading: "Pricing on Whop",
        paragraphs: [
          "Quant Protocol is $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal. 1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions. Quant Protocol + Setup & Guidance Session is $297 today ($199 for the first month plus $98 for one private 1-hour setup and guidance session), then $199 every 30 days. Custom bot builds start at $349 and go through the inquiry form, not a buy button. The Prop Firm Protocol is free on Whop.",
          "All of those checkouts open the [Whop store](https://whop.com/quicksilver-algo/). This website does not charge the card. Cancel, refunds, and receipts are handled in Whop. The [pricing page](/pricing) lists the same numbers next to the buttons. The [refund note](/refund) says the same thing in policy language, and it is still marked as a draft for the owner to review.",
          "Access to the paid bot follows an active Quant membership: the monthly plan or the 12-month plan. Mentorship by itself is not the bot. The free protocol by itself is not the bot. When a paid Quant membership ends, paid access ends. Lifetime access is not a product on this site.",
        ],
      },
      {
        id: "who",
        heading: "Who it is for, and who should skip it",
        paragraphs: [
          "It fits a trader who already has, or is about to open, a TradeLocker account and wants rules executed the same way on NAS100, US30, gold, silver, USDCAD, or US Oil. It fits someone who will read the daily loss number before they click enable. It also fits educators and community owners who would rather [refer members through the affiliate program](/affiliates) than invent a second checkout. The commission is 30% of each payment while that member stays subscribed. That is the rate. It is not an income target.",
          "Skip it if you need a broker, a funded account, or a person to place the trades for you. Skip it if you want a guarantee that a challenge will be passed. Skip it if you only trade from a phone browser and will not install TradeLocker Desktop. The [about page](/about) says who builds the software. The [FAQ](/faq) answers billing, TradeLocker, risk, and affiliates in shorter form.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot/install", label: "Install a bot in TradeLocker Studio" },
      { href: "/tradelocker-trading-bot/vs-mt4-mt5", label: "TradeLocker bots compared with MT4 and MT5 EAs" },
      { href: "/tradelocker-trading-bot/custom-development", label: "How custom TradeLocker bot development works" },
      { href: "/pricing", label: "Pricing for Quant Protocol, mentorship, and setup guidance" },
      { href: "/strategies", label: "Strategy notes: SuperTrend, sessions, and levels" },
    ],
    faqs: [
      {
        question: "Does Quant Protocol run on TradeLocker Web?",
        answer:
          "No. Install TradeLocker Desktop, then add the bot from the desktop marketplace or Studio. The browser app will not run this bot.",
      },
      {
        question: "What does the $1,499 plan renew into?",
        answer:
          "It is one payment for 12 months. It does not auto-renew. A monthly plan is $199 and bills on the schedule Whop shows at checkout.",
      },
      {
        question: "Will the bot pass a prop firm challenge?",
        answer:
          "No. A challenge can be failed by daily loss, drawdown, or a consistency rule even when the entries look fine. Read the firm's current rules. The free Prop Firm Protocol is a checklist, not a pass.",
      },
    ],
  },
  {
    path: "/tradelocker-trading-bot/install",
    title: "Install a Bot in TradeLocker Studio",
    description:
      "Install Quant Protocol in TradeLocker Desktop and Studio. Confirm the symbol, the risk inputs, and that the web app cannot run the bot.",
    keyword: "install bot TradeLocker Studio",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "How to install a bot in TradeLocker Studio",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(
      { name: "Trading bot", path: "/tradelocker-trading-bot" },
      { name: "Install", path: "/tradelocker-trading-bot/install" }
    ),
    intro: [
      "Quant Protocol is added inside TradeLocker Desktop, not in a random download folder on this website. This is the install path for the [TradeLocker algo trading bot](/tradelocker-trading-bot), written so you can tell a finished install from a chart that only looks busy.",
      "Do this on a desktop you can leave logged in for the session you intend to trade. A laptop that sleeps will not manage an order. Confirm the account currency and the daily loss in that currency before you enable anything. The steps below are the whole job. There is no second installer on quicksilveralgo.com.",
    ],
    sections: [
      {
        id: "desktop",
        heading: "Use the desktop app first",
        paragraphs: [
          "Install TradeLocker Desktop from TradeLocker and log in with the account your broker or firm issued. The marketplace bot does not run in TradeLocker Web. If you skip this step you will hunt through browser menus and find nothing to enable.",
          "Check the symbol list before you touch the bot. NAS100, US30, XAUUSD, XAGUSD, USDCAD, and US Oil are the instruments we write about. If the account uses a different ticker, such as a cash index under another name, match the contract the firm actually allows. A bot attached to the wrong symbol is a silent failure.",
        ],
      },
      {
        id: "studio",
        heading: "Find the bot in Studio or the marketplace",
        paragraphs: [
          "Open the desktop workspace and look for the bot marketplace or Studio entry your build of TradeLocker shows. Search for Quicksilver Quant Protocol. Add it to a chart of one symbol you intend to trade, not to a watchlist of thirty.",
          "Leave trading disabled until the inputs are set. Studio is where you confirm the bot is the Quicksilver build and that it is attached to this chart. A second copy on a second chart is a second position stream. Do that only if the daily loss limit can survive both.",
        ],
      },
      {
        id: "inputs",
        heading: "Set risk before you enable orders",
        paragraphs: [
          "Write the daily loss in account currency on a note you can see. Then set size so one full stop loses a slice of that number you can name out loud. The [position sizing](/prop-firm-trading/position-sizing) page is the arithmetic. The [daily loss](/prop-firm-trading/daily-loss-limits) page is why the cap exists.",
          "Session filters matter here. If you do not want Asia-range noise, do not enable a session you will not watch. [Session trading](/strategies/session-trading) explains Asia and New York opens. The bot should not be your first look at those clocks.",
        ],
      },
      {
        id: "check",
        heading: "A finished install looks like this",
        paragraphs: [
          "You are in TradeLocker Desktop. The bot is on one chart. The symbol is one you meant. Size is tied to a stop and a daily loss. You know how to turn it off without deleting the chart. You can still place and close a manual order, which proves the account connection is alive.",
          "If any of those is missing, stop. Buying access does not finish the install. Access is $199 a month or $1,499 for 12 months on Whop, and the [pricing page](/pricing) is where those buttons live. The [parent guide](/tradelocker-trading-bot) explains what the bot is allowed to do after it is on.",
        ],
      },
      {
        id: "mistakes",
        heading: "Install mistakes that look like strategy problems",
        paragraphs: [
          "The usual miss is enabling the bot on TradeLocker Web and concluding the product is broken. The desktop app is required. The second miss is attaching the bot to a symbol the account cannot trade, then reading a flat chart as 'no signal.' Open the broker's symbol specification and match the ticker before you judge the rules.",
          "The third miss is stacking two charts of the same idea because the first hour felt quiet. Two copies can both fire on the same move and double the loss. One chart, one size, one daily loss. If you want a different symbol, decide whether the daily loss is shared across both. Write that down before the second attach. Then re-read the [parent page](/tradelocker-trading-bot) so the install still matches the product you bought.",
        ],
      },
      {
        id: "after",
        heading: "After it is on",
        paragraphs: [
          "Watch the first session you enabled. A SuperTrend flip in a dead hour is information, not a reason to widen size. Read [SuperTrend](/strategies/supertrend) if the flips surprise you. Read the market page for the symbol on the chart so the session you picked matches the way that market actually moves.",
          "If the platform rejects orders, read the firm or broker message before you change ten inputs. Rejects are often a symbol permission, a lot step, or a daily loss that has already tripped. Quicksilver cannot see that account. Support is email, listed on the [support page](/support).",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot", label: "Back to the TradeLocker algo trading bot" },
      { href: "/tradelocker-trading-bot/vs-mt4-mt5", label: "How this differs from an MT4 or MT5 EA" },
      { href: "/markets", label: "Markets Quant Protocol is built around" },
    ],
    faqs: [
      {
        question: "Can I install Quant Protocol from an EA file?",
        answer:
          "No. TradeLocker does not run MT4 or MT5 Expert Advisor files. Add the bot inside TradeLocker Desktop.",
      },
      {
        question: "Does the free Prop Firm Protocol install the bot?",
        answer:
          "No. The free protocol on Whop is a checklist for prop-account rules. The bot is the paid Quant Protocol plan.",
      },
    ],
  },
  {
    path: "/tradelocker-trading-bot/vs-mt4-mt5",
    title: "TradeLocker Bots vs MT4 and MT5 EAs",
    description:
      "TradeLocker bots are not MT4 or MT5 Expert Advisors. See what carries over, what does not, and how Quant Protocol is installed instead.",
    keyword: "TradeLocker bots vs MT4 MT5",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "TradeLocker bots versus MT4 and MT5 EAs",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(
      { name: "Trading bot", path: "/tradelocker-trading-bot" },
      { name: "Versus MT4 and MT5", path: "/tradelocker-trading-bot/vs-mt4-mt5" }
    ),
    intro: [
      "Traders moving to TradeLocker often ask for the same Expert Advisor they ran on MetaTrader. Quant Protocol is a [TradeLocker algo trading bot](/tradelocker-trading-bot). It is not an .ex4 or .ex5 file, and MetaTrader will not load it.",
      "The comparison is about the container and the account rules, not about which brand of chart is morally better. If your edge was 'I knew the MT5 symbol spec by heart,' you have to learn the TradeLocker spec the same way. Bring the rules. Leave the compiled file.",
    ],
    sections: [
      {
        id: "words",
        heading: "Bot and Expert Advisor are not the same file",
        paragraphs: [
          "On MT4 and MT5, an Expert Advisor is a compiled program the terminal runs against a chart. On TradeLocker, a bot is installed through that platform's own marketplace or Studio and runs in TradeLocker Desktop. The job can look similar: watch price, send orders, manage a stop. The container is different. You cannot copy the file across and press compile.",
          "That also means set files, magic numbers, and DLL permissions do not come with you. If a vendor's EA needs a Windows DLL or a local license key, TradeLocker has no slot for that habit. [Custom development](/tradelocker-trading-bot/custom-development) is how a rule set gets rebuilt for TradeLocker, from $349 as an inquiry, not as a file converter.",
        ],
      },
      {
        id: "execution",
        heading: "Execution still belongs to the account",
        paragraphs: [
          "Both worlds send orders to someone else's matching engine. Spreads, swaps, lot steps, and symbol names are set by the broker or the prop firm. A strategy that needed a 0.1 lot minimum on MT5 may be a different size on TradeLocker. Recheck [position sizing](/prop-firm-trading/position-sizing) instead of pasting the old lot.",
          "Hedging rules differ by account. Some MetaTrader accounts allow buy and sell on the same symbol. Some TradeLocker or prop accounts net the position or ban the second side. Read the account specification. The bot will not invent a hedge the server refuses.",
        ],
      },
      {
        id: "logic",
        heading: "What is worth carrying over",
        paragraphs: [
          "The idea can move even when the file cannot. A [SuperTrend](/strategies/supertrend) filter, a session window, and a level are platform-neutral concepts. Quant Protocol is built on those, aimed at NAS100, US30, gold, silver, USDCAD, and US Oil. If your old EA was a news spike scalper or a grid, it is a different product. Do not expect this bot to imitate it.",
          "[Trend-following versus scalping](/strategies/trend-following-vs-scalping) is the decision to make before you miss the old EA. Scalping depends on spread and on being allowed to trade the exact minute you want. Prop daily-loss rules punish a cluster of small losses. Trend rules wait longer and lose differently. Neither is free money.",
        ],
      },
      {
        id: "install",
        heading: "What you do instead of copying a folder",
        paragraphs: [
          "Install TradeLocker Desktop, add Quant Protocol from the marketplace or Studio, and attach it to one symbol. The [install guide](/tradelocker-trading-bot/install) is the sequence. There is no MetaEditor step and no strategy tester file to import from MT5.",
          "Test on size you can lose. A weekend backtest from another platform is not evidence the same trades will print here. Symbol specs and session gaps change fills. Treat the first days as a check that orders match the rules, not as a scoreboard.",
        ],
      },
      {
        id: "tester",
        heading: "Testers, ticks, and false confidence",
        paragraphs: [
          "MT5's strategy tester is a laboratory for MQL. It is not a laboratory for a TradeLocker bot. A pretty equity curve from 2019 on a different symbol spec does not transfer. If you must compare, compare the rules in words: session, filter, stop, daily stop. Then watch live or demo orders on TradeLocker and see if those words are what the bot did.",
          "Demo fills are still not live fills. Spreads and slippage change. Use the demo to catch 'it bought when the rule said sell,' not to publish a win rate. We do not publish one. If an old EA's marketing was a win-rate screenshot, leave that screenshot behind when you move. The [strategy pages](/strategies) describe the ideas Quant Protocol uses. They are not a track record.",
        ],
      },
      {
        id: "choose",
        heading: "When to stay on MetaTrader",
        paragraphs: [
          "Stay if your broker only offers MT4 or MT5 and you will not open a TradeLocker account. Quant Protocol does not remote-control MetaTrader. Stay if your rules depend on a library that only compiles in MQL. Rebuilding that library is a custom project with a written scope, not a checkbox.",
          "Move if the account you actually trade is already on TradeLocker and you want this bot's session and trend rules. Pricing is $199 a month or $1,499 for 12 months with no auto-renewal, on Whop. The [bot page](/tradelocker-trading-bot) is the product description. This page is only the platform difference.",
        ],
      },
    ],
    links: [
      { href: "/tradelocker-trading-bot", label: "Quant Protocol, the TradeLocker algo trading bot" },
      { href: "/tradelocker-trading-bot/install", label: "Install steps in TradeLocker Studio" },
      { href: "/custom-bots", label: "Custom bot builds from $349" },
    ],
    faqs: [
      {
        question: "Can I run an MT5 EA and Quant Protocol on the same idea?",
        answer:
          "Only if you rebuild the rules for each platform and size them for each account. The files are not interchangeable, and the fills will not match tick for tick.",
      },
    ],
  },
  {
    path: "/tradelocker-trading-bot/custom-development",
    title: "Custom TradeLocker Bot Development",
    description:
      "How a custom TradeLocker bot is scoped, priced from $349, and delivered. Inquiry first. No profit promise and no challenge-pass guarantee.",
    keyword: "custom TradeLocker bot development",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Custom TradeLocker bot development",
    kind: "article",
    minWords: 800,
    cta: "custom",
    crumbs: crumbs(
      { name: "Trading bot", path: "/tradelocker-trading-bot" },
      { name: "Custom development", path: "/tradelocker-trading-bot/custom-development" }
    ),
    intro: [
      "Quant Protocol is the bot we already ship. A custom build is a different job: your rules, written for TradeLocker, quoted from $349. This page explains the work. The [service page](/custom-bots) is where the inquiry form sits.",
      "Read this before you write a long email. Most inquiries are either a fit for the bot we already sell or a fit for a short custom job. A few are requests we will not build. The sections below sort those cases so the form is a brief, not a wish list.",
    ],
    sections: [
      {
        id: "scope",
        heading: "What a custom bot can and cannot be",
        paragraphs: [
          "A custom bot can encode rules you can say without a story. Examples: trade NAS100 only in the New York window, use a SuperTrend filter, skip the half hour after a named news release, and stop for the day at a loss you set. A custom bot cannot promise a pass, a payout, or a monthly return. If the request is 'make it profitable,' there is nothing to build.",
          "It also cannot bypass a broker or a prop firm. Lot limits, symbol locks, and daily loss closes still win. We will not build a bot whose purpose is to hide risk from a firm. That request gets refused.",
        ],
      },
      {
        id: "brief",
        heading: "The brief we need before a price above the floor",
        paragraphs: [
          "$349 is the floor for an inquiry, not a quote for every idea. A narrow filter on one symbol is a smaller job than a multi-market system with news calendars and partial exits. The form asks what the bot must do, which symbols, which sessions, and what 'wrong' looks like so we can stop.",
          "Bring the rules in sentences. A screenshot of an MT4 inputs tab is a clue, not a specification. [TradeLocker bots are not MT4 EAs](/tradelocker-trading-bot/vs-mt4-mt5). Say what should happen when the stop is hit, when the session ends, and when the platform rejects the order.",
        ],
      },
      {
        id: "build",
        heading: "How the build proceeds",
        paragraphs: [
          "We confirm the brief in email, then say whether it fits TradeLocker and what the next price is if it is above $349. You approve that before build time is spent. The bot is installed and checked in TradeLocker Desktop, the same place [Quant Protocol is installed](/tradelocker-trading-bot/install).",
          "You test on an account you control, at a size you can lose. We look for 'the order matched the rule,' not for a green week. Markets can lose with correct code. Support after delivery is about defects against the written brief, not about adding a new strategy for free.",
        ],
      },
      {
        id: "off-the-shelf",
        heading: "When Quant Protocol is the better buy",
        paragraphs: [
          "If your rules are SuperTrend, Asia and New York sessions, and levels on NAS100, US30, gold, silver, USDCAD, or US Oil, start with the product that already exists. It is $199 a month or $1,499 for 12 months. Read the [bot pillar](/tradelocker-trading-bot) and the [strategy notes](/strategies) before you pay for a custom clone of the same idea.",
          "Custom work is for a rule we do not ship. Mentorship, at $179 for two sessions, is for review of your process with a person. It is not a build. The [mentorship page](/mentorship) keeps those offers separate so the invoice matches the job.",
        ],
      },
      {
        id: "own",
        heading: "What you are buying",
        paragraphs: [
          "You are buying a build against a written brief, delivered so it can run in TradeLocker Desktop. You are not buying Quicksilver's company, and you are not buying a license to resell the bot as your own product unless that is written in the quote. If you want to refer people to the public Quant Protocol plan, that is the [affiliate program](/affiliates), 30% recurring while the member stays subscribed, paid by Whop.",
          "Keep the brief, the quote, and the test notes in one email thread. When something looks wrong later, the question is 'does this differ from the brief,' not 'can you make this week green.' That line keeps the project honest. The [custom bots service page](/custom-bots) repeats the price floor and holds the form. Use this page to decide if you even need a custom build.",
        ],
      },
      {
        id: "do-not",
        heading: "What we will not write into the spec",
        paragraphs: [
          "No earnings target. No 'pass the challenge' clause. No hiding of drawdown. No use of the old site referral program. Affiliates who want to talk about a custom offer use the [affiliate rules](/affiliates): 30% recurring on Whop for a subscribed member, and no income screenshot.",
          "Send the brief through the form on the [custom bots page](/custom-bots). If email is easier, the address is on the [support page](/support). Include the symbol, the session, the stop logic, and the daily loss. That is enough to say yes, no, or 'not at $349.'",
        ],
      },
    ],
    links: [
      { href: "/custom-bots", label: "Custom bot inquiry form" },
      { href: "/tradelocker-trading-bot", label: "The off-the-shelf Quant Protocol bot" },
      { href: "/mentorship", label: "1-on-1 mentorship, which is not a build" },
    ],
    faqs: [
      {
        question: "Is $349 the final price?",
        answer:
          "It is the starting price for an inquiry. A larger rule set is quoted before any build. You approve that quote in writing.",
      },
    ],
  },
];
