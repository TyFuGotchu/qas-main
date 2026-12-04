import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";

const FILE = "src/lib/seo/articles/strategies.ts";
const hub = { name: "Strategies", path: "/strategies" };

export const strategyPages: SeoPage[] = [
  {
    path: "/strategies",
    title: "Trading Strategies | SuperTrend and Sessions",
    description:
      "How Quicksilver uses SuperTrend, Asia and New York sessions, and price levels. Education only. No win-rate claim and no signals.",
    keyword: "SuperTrend trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Strategies behind the TradeLocker bot",
    kind: "article",
    minWords: 1500,
    cta: "store",
    crumbs: crumbs(hub),
    intro: [
      "Quant Protocol is a [TradeLocker algo trading bot](/tradelocker-trading-bot). The ideas under it are ordinary and checkable: a SuperTrend filter, session clocks, and levels you can see on a chart. This hub is the map. It is not a signal feed and not a win rate.",
      "Each child page is one idea, written so you can tell a trend day from a chop day without buying a private indicator. If you came for a 'break of structure' course, that library was removed. It was pulling searches we do not sell. These pages are the replacement topics.",
    ],
    sections: [
      {
        id: "trend",
        heading: "Trend-following, stated plainly",
        paragraphs: [
          "Trend-following means you try to stay with a move that is already underway and you try to get out when that move fails. It loses when the market chops. It is not a moral improvement over any other style. It is a choice about what kind of loser you can sit with.",
          "[SuperTrend](/strategies/supertrend) is the filter Quant Protocol leans on. It trails price and flips when a close is far enough the other way. Used alone it will flip all morning in a range. That is why it sits next to a session and a level, not on an island.",
          "[Trend-following versus scalping](/strategies/trend-following-vs-scalping) is the page to read if your habit is many small trades. Scalping and a prop daily-loss limit argue with each other. Know which one you are choosing.",
        ],
      },
      {
        id: "sessions",
        heading: "Sessions are part of the strategy",
        paragraphs: [
          "Asia and New York are the clocks we care about. Asia often builds a range. New York often decides whether that range holds. [Session trading](/strategies/session-trading) explains both opens without calling them a fortune.",
          "The instrument decides which clock matters. [NAS100](/markets/nas100) and [US30](/markets/us30) belong to the US cash session. [Gold](/markets/gold) and [silver](/markets/silver) also move hard in London and around US data. [USDCAD](/markets/usdcad) and [US Oil](/markets/us-oil) share an oil story and a New York afternoon. A session rule copied from forex onto an index without looking is how a bot trades an empty book.",
        ],
      },
      {
        id: "levels",
        heading: "Levels you do not need a feed for",
        paragraphs: [
          "A level here means a prior high, a prior low, or a session boundary. [Level-based trading](/strategies/level-based-trading) is how those prices get used as places to join or to admit you are wrong. They are not secret. If a method needs an unmarked number from a private chat, it is not this method.",
          "Stops belong beyond the level that invalidates the idea. [Position sizing](/prop-firm-trading/position-sizing) then turns that distance into cash. Strategy without size is a drawing.",
        ],
      },
      {
        id: "tools",
        heading: "ADX, DI, and squeeze as context",
        paragraphs: [
          "ADX and the directional lines try to say whether a market is trending. A squeeze tries to say whether range has compressed. [ADX, DI, and squeeze momentum](/strategies/adx-squeeze) is the short course. None of them is a buy button. They are ways to skip a SuperTrend flip that is only noise.",
          "We do not publish optimized settings as a promise. A length that looked tidy on one year of NAS100 can be nonsense on silver. If you change inputs, write down what you changed and why. The bot will not remember your reason.",
        ],
      },
      {
        id: "use",
        heading: "How this connects to the bot",
        paragraphs: [
          "Read the idea, then decide if it matches the account. A prop daily loss does not care that the strategy was 'correct' on a higher timeframe. The [prop firm pages](/prop-firm-trading) come before you enable automation. The [install guide](/tradelocker-trading-bot/install) comes after the risk number exists.",
          "The [academy](/academy) is the course inside the Whop community if you want the same material walked through with the group. The [briefs](/briefs) index is where daily notes will go. None are published yet. When they are, they will name the instrument, the levels, the news, and a bias, and they will link back here.",
          "Prices, if you want the software after you understand the idea: $199 a month or $1,499 for 12 months with no auto-renewal, on Whop. Understanding the page is free. The bot is not included in the free Prop Firm Protocol.",
        ],
      },
      {
        id: "not",
        heading: "What these pages will not do",
        paragraphs: [
          "They will not call the next trade. They will not show a profit screenshot. They will not revive order-block or fair-value-gap essays that ranked for the wrong queries. If you need that vocabulary, it is widely written elsewhere. It is not the product.",
          "They will not tell you a challenge will be passed if you follow a checklist. The checklist exists so you notice a rule before it fails you. Failure is still allowed by the market.",
        ],
      },
      {
        id: "together",
        heading: "How the ideas sit together",
        paragraphs: [
          "SuperTrend is the direction label. The session is the clock that says whether you are even allowed to care about that label. The level is the price that proves the label wrong. ADX and squeeze language, on their own page, are a way to notice when the label is flipping inside a range. None of the four is a trade by itself. A flip in the middle of a dead Asia hour, through no level you could mark yesterday, with a range that has not expanded, is noise that happens to have a name. The bot can still take it if you enabled that hour. The pages exist so you do not enable hours you cannot explain.",
          "Read them in that order if you are new: [SuperTrend](/strategies/supertrend), then [sessions](/strategies/session-trading), then [levels](/strategies/level-based-trading), then the [trend versus scalp](/strategies/trend-following-vs-scalping) choice, then [ADX](/strategies/adx-squeeze) as a veto rather than a new religion. The [glossary](/glossary#supertrend) is the one-sentence version of each word. This hub is the map. The [bot page](/tradelocker-trading-bot) is the product that can execute the combination on TradeLocker Desktop, at $199 a month or $1,499 for 12 months. Reading the map does not start the subscription.",
        ],
      },
      {
        id: "markets-link",
        heading: "The same rules, six different markets",
        paragraphs: [
          "A session that fits NAS100 can be the wrong clock for gold. A stop distance that is normal on US30 can be a daily loss on silver if you paste the size. The strategy pages stay general on purpose. The [market pages](/markets) are where the clock and the drivers change. Use both. Traders who only read the indicator page tend to run one template on every symbol and then call the template broken. The template was never the whole decision.",
          "Daily notes, when they exist, will not replace these pages. A [brief](/briefs) can say what the Asia high was on a date. It cannot repeal the definition of a level. If a brief and a strategy page ever seem to disagree, the brief is a dated observation and the strategy page is the standing rule. Neither one is an order. Prop accounts add another layer: the [prop firm trading](/prop-firm-trading) pages can force you flat even when SuperTrend is still in a trend. The agreement wins.",
        ],
      },
      {
        id: "practice-hub",
        heading: "A way to study without a signal",
        paragraphs: [
          "Pick one instrument you already watch. For ten sessions, write only three lines: the session you marked, whether SuperTrend and that session agreed, and the prior high or low you would have used as invalidation. Do not add a profit column. The point is to see how often the rules are simply quiet. People quit trend rules because they expected a decision every hour. The rules are allowed to say nothing. That silence is not a bug in the page and it is not a reason to switch to a scalping template you have not written down.",
          "If the ten sessions still match how you want to lose, then look at install and price. If they do not, do not buy the bot to 'see if it feels better live.' Live only adds spread and a daily loss limit. The [install guide](/tradelocker-trading-bot/install) is for people who already accept the rules. [Mentorship](/mentorship) is for a review of your process, not for a private rewrite of SuperTrend on a call. A different rule set is a [custom bot](/custom-bots) from $349, and only if you can write the rule.",
          "Keep the notes. A week later you should be able to tell a quiet session from a trend session without opening a new indicator. If you cannot, reread the child page that confused you instead of adding a fifth tool. The [glossary](/glossary) is there when a word slipped. The [market page](/markets) for the symbol you picked is there when the clock was the actual problem. Strategy pages explain ideas. They do not replace the symbol, the session, or the loss limit, and they do not become more true because you paid. Payment only turns the same rules into software on TradeLocker Desktop. The pages stay free either way, and they stay education rather than a call to buy or sell a symbol today.",
        ],
      },
    ],
    links: [
      { href: "/strategies/supertrend", label: "SuperTrend strategy explained" },
      { href: "/strategies/trend-following-vs-scalping", label: "Trend-following versus scalping" },
      { href: "/strategies/session-trading", label: "Asia and New York session trading" },
      { href: "/strategies/level-based-trading", label: "Level-based setups" },
      { href: "/strategies/adx-squeeze", label: "ADX, DI, and squeeze momentum" },
      { href: "/tradelocker-trading-bot", label: "The TradeLocker bot that uses these ideas" },
      { href: "/glossary#supertrend", label: "Glossary: SuperTrend, sessions, and levels" },
    ],
    faqs: [
      {
        question: "Are these signals?",
        answer:
          "No. They explain the ideas Quant Protocol is built around. They do not tell you to buy or sell a symbol today.",
      },
      {
        question: "Where did the break-of-structure guides go?",
        answer:
          "They were removed. Those searches were not the business. The live strategy topics are SuperTrend, sessions, levels, and the tools on this hub.",
      },
    ],
  },
  {
    path: "/strategies/supertrend",
    title: "SuperTrend Trading Strategy Explained",
    description:
      "What SuperTrend measures, when a flip is just noise, and how Quicksilver uses it with sessions and levels on a TradeLocker bot.",
    keyword: "SuperTrend trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "SuperTrend trading strategy",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, { name: "SuperTrend", path: "/strategies/supertrend" }),
    intro: [
      "SuperTrend is a trailing stop built from average true range. When price closes beyond it, the tool flips direction. Quant Protocol uses that flip as a filter inside a [TradeLocker bot](/tradelocker-trading-bot), not as a standalone command to mortgage the account.",
      "This page says what the tool can see and what it cannot. It is education. It is not a backtest and not a performance claim. The [strategy hub](/strategies) links the rest of the ideas that have to agree with it.",
    ],
    sections: [
      {
        id: "math",
        heading: "What it is actually measuring",
        paragraphs: [
          "Average true range is a measure of recent range, including gaps. SuperTrend places a line that many ATR multiples away from a median price and walks that line in the direction of the current trend. A close through the line flips the trend label.",
          "It does not know about a central bank, an inventory report, or your daily loss limit. A wide ATR setting flips less often and gives back more open profit. A tight setting flips in lunchtime noise. Neither setting is 'correct' on every symbol.",
        ],
      },
      {
        id: "fail",
        heading: "Where it fails",
        paragraphs: [
          "It fails in ranges. The line gets tagged, flips, and gets tagged again. A morning of that on [NAS100](/markets/nas100) can be a full [daily loss](/prop-firm-trading/daily-loss-limits) if size was set for a trend day. The fix is not a secret input. The fix is skipping the session or demanding a [level](/strategies/level-based-trading) and a trend reading from [ADX](/strategies/adx-squeeze).",
          "It also fails when you treat every flip as equal. A flip into the New York open is a different event from a flip at a dead hour. [Session trading](/strategies/session-trading) is the clock. SuperTrend is the direction label inside that clock.",
        ],
      },
      {
        id: "use",
        heading: "How to use it without turning it into a religion",
        paragraphs: [
          "Pick one symbol. Mark the session you are allowed to trade. Let SuperTrend define the working direction. Only then look for a level that agrees. If the level is so far away that [position size](/prop-firm-trading/position-sizing) becomes a joke, skip the trade. The tool did its job by staying out.",
          "Write the inputs down. If you change them after a losing day, you are curve-fitting a mood. Review a set of trades later, not in the minute after a stop. The bot will execute whatever you saved. It will not grade your mood.",
        ],
      },
      {
        id: "bot",
        heading: "What the bot will not add",
        paragraphs: [
          "Quant Protocol will not text you a reason. It will follow the rules it was given. If you want a person to argue with the flip, that is [mentorship](/mentorship), $179 for two sessions, and it still is not a promise the next flip works.",
          "If you want a different trailing logic entirely, that is a [custom build](/custom-bots) from $349. Do not expect the off-the-shelf bot to imitate an MT4 SuperTrend EA tick for tick. [Platform differences](/tradelocker-trading-bot/vs-mt4-mt5) are real.",
        ],
      },
      {
        id: "next",
        heading: "What to read next",
        paragraphs: [
          "If you scalp, read why that fights this tool: [trend-following versus scalping](/strategies/trend-following-vs-scalping). If you trade gold around data, read the [gold page](/markets/gold) so the session you enable is the session that actually moves.",
          "Then, if the rules still match the account, the product is $199 a month or $1,499 for 12 months on Whop. Reading this page does not start the subscription.",
        ],
      },
      {
        id: "fails",
        heading: "How SuperTrend fails in public",
        paragraphs: [
          "It fails in a range by flipping, losing, flipping back, and losing again. The losses are small until size is large or until a prop daily limit is tight. Traders then lengthen the setting until the flips stop, which also means they give back more of the trends they wanted. There is no public Quicksilver length that escapes that tradeoff, and we will not invent one for a landing page. The [ADX and squeeze note](/strategies/adx-squeeze) is the honest companion: sometimes the right act is to stand down, not to retune mid-session because the last flip hurt.",
          "It also fails across a gap. The band is a calculation on bars that already printed. A headline can open the next bar beyond the stop you thought the band implied. Gold and oil do this often enough that the [market pages](/markets) mention news before they mention the indicator. If your account cannot survive a bad fill, the filter does not make you safe. Size does. Read [position sizing](/prop-firm-trading/position-sizing) before you treat a smooth back-of-the-napkin flip as a plan. The [glossary entry](/glossary#supertrend) stays short so this page can hold the failure modes. Treat a flip after a news candle as suspect until the spread looks normal again. If you need a number to feel safe, you are looking for a promise this page will not make. Stop looking here.",
        ],
      },
    ],
    links: [
      { href: "/strategies", label: "All strategy notes" },
      { href: "/strategies/session-trading", label: "Session trading" },
      { href: "/tradelocker-trading-bot", label: "Quant Protocol" },
      { href: "/glossary#supertrend", label: "SuperTrend definition" },
    ],
    faqs: [
      {
        question: "Which SuperTrend settings should I use?",
        answer:
          "We do not publish a magic length. A tighter line flips more. Match the setting to the session and the daily loss, and write down any change you make.",
      },
    ],
  },
  {
    path: "/strategies/trend-following-vs-scalping",
    title: "Trend-Following vs Scalping",
    description:
      "Trend-following waits and loses in chops. Scalping trades often and collides with spread and daily loss limits. How to choose before you automate.",
    keyword: "trend following vs scalping",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Trend-following versus scalping",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, {
      name: "Trend vs scalp",
      path: "/strategies/trend-following-vs-scalping",
    }),
    intro: [
      "Trend-following and scalping fail in different ways. Quant Protocol is built as a trend tool with [SuperTrend](/strategies/supertrend), sessions, and levels. It is not a scalping product. This page is so you do not buy it expecting the other thing.",
      "Neither style has a published win rate here. A style is a description of holding time and of what kind of cost hurts you. The [strategy hub](/strategies) is the index.",
    ],
    sections: [
      {
        id: "trend",
        heading: "What trend-following asks of you",
        paragraphs: [
          "You wait for a direction that already exists. You hold through ordinary noise. You get out when the trailing logic flips or the level fails. You will sit through give-back of open profit. You will have stretches of small losses when the market ranges.",
          "Costs that hurt are wide stops and overnight or news gaps, not the spread on a one-minute chart. [Position sizing](/prop-firm-trading/position-sizing) has to use the real stop, which is often larger than a scalper expects. The daily loss must survive more than one of those stops.",
        ],
      },
      {
        id: "scalp",
        heading: "What scalping asks of you",
        paragraphs: [
          "You trade often, you need a tight spread, and you need permission to be in the market at that exact minute. A prop firm that bans news or counts floating loss will punish a cluster of scratches. Slippage on [US Oil](/markets/us-oil) or [NAS100](/markets/nas100) at the open can be larger than the target.",
          "A SuperTrend flip is a poor scalp trigger. By the time the close confirms, the scalp is over. If that is the trade you want, this bot is the wrong tool. We would rather say that here than on a refund thread.",
        ],
      },
      {
        id: "prop",
        heading: "Prop rules pick a side for you",
        paragraphs: [
          "A tight daily loss and a consistency rule favor fewer, planned trades over a hundred probes. That does not make trend-following safe. It makes high-frequency scratching hard to survive. Read [daily loss limits](/prop-firm-trading/daily-loss-limits) before you automate either style.",
          "Quicksilver will not build a scalp-everything bot whose purpose is to dodge a firm's software. A [custom request](/custom-bots) still has to be a rule we can say out loud and that the account allows.",
        ],
      },
      {
        id: "choose",
        heading: "A practical choice",
        paragraphs: [
          "If you can leave a trade alone for a session and you care about Asia and New York structure, read [session trading](/strategies/session-trading) and the [bot page](/tradelocker-trading-bot). If you need to be flat in two minutes, stay manual or stay on a platform built for that, and do not force this product to pretend.",
          "Test the choice on size you can lose. A week of demo trend trades will feel slow if you are a scalper. That feeling is information. It is not a reason to triple the size so the boredom pays.",
        ],
      },
      {
        id: "cost",
        heading: "Costs people forget",
        paragraphs: [
          "Spread and commission hurt scalps first. Swaps and gaps hurt swing and trend trades that are held across a session change. Know which bill you are paying. The market pages note when a symbol usually moves. They do not quote your broker's spread.",
          "The paid bot is $199 a month or $1,499 for 12 months if you want these trend rules executed on TradeLocker. Scalpers do not need to buy it to learn they are scalpers. This page is free.",
        ],
      },
      {
        id: "choose",
        heading: "Choose the loser you can sit with",
        paragraphs: [
          "Trend-following pays you late and takes it back in chunks when the trend bends. You sit through pullbacks that look like mistakes. Scalping pays you in small clicks and then meets a spread, a slip, or a daily loss rule that eats the clicks in one cluster. Prop accounts are often harsher on the cluster than on the slow loser, because a handful of scratches can still hit a daily cap if size is lazy. Neither style is morally better. Quant Protocol is built as the slow one. Buying it to scalp will feel like the software is ignoring you. It is ignoring the style you did not buy.",
          "If you already know you need fills in the first minute of a news print, stop here and do not force this bot to imitate that. A [custom build](/custom-bots) is still the wrong place to hide a scalping wish behind the word SuperTrend. Write the actual rule or keep it manual. If you can sit with the slow loser, the rest of the cluster is [sessions](/strategies/session-trading) and [levels](/strategies/level-based-trading). The [bot pillar](/tradelocker-trading-bot) says what gets automated. This page only forces the style decision before the checkout. Make the decision in writing so you do not relitigate it after one quiet hour. Quiet hours are part of trend-following. They are not a sign that the page failed you. Sit with them.",
        ],
      },
    ],
    links: [
      { href: "/strategies/supertrend", label: "SuperTrend, the trend filter" },
      { href: "/strategies", label: "Strategy hub" },
      { href: "/prop-firm-trading", label: "Why daily loss changes the choice" },
    ],
    faqs: [
      {
        question: "Can Quant Protocol be set to scalp?",
        answer:
          "It is not sold as a scalper. Tight flips in a range are a failure mode of SuperTrend, not a feature to lean on.",
      },
    ],
  },
  {
    path: "/strategies/session-trading",
    title: "Asia and New York Session Trading",
    description:
      "How Asia and New York opens behave, why a TradeLocker bot should care about the clock, and which Quicksilver markets use which session.",
    keyword: "New York session trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Session trading: Asia and New York opens",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, { name: "Sessions", path: "/strategies/session-trading" }),
    intro: [
      "A session is a stretch of the day when a market usually has its participants. Quant Protocol cares about the Asia open and the New York open. This page says what those clocks are for. It does not claim either open is a buy.",
      "Pair it with the symbol. [NAS100](/markets/nas100) is not an Asia story the way some yen pairs are. The [strategy hub](/strategies) keeps SuperTrend and levels next to this clock so you do not trade the clock alone.",
    ],
    sections: [
      {
        id: "asia",
        heading: "What the Asia open is good for",
        paragraphs: [
          "Asia often sets a range. Liquidity can be thinner on US index products. A break of that range that immediately fails is a common way to get chopped if a bot treats every poke as a trend. [SuperTrend](/strategies/supertrend) will flip on those pokes if you leave it on.",
          "Use Asia as a map of the overnight high and low. Those prices become [levels](/strategies/level-based-trading) for New York. Trading the entire Asia session because you are awake is not a strategy. It is a schedule.",
        ],
      },
      {
        id: "ny",
        heading: "What the New York open is good for",
        paragraphs: [
          "New York is when US data, US equity cash, and a lot of metals flow show up. Trends that survive this open are the ones a trend bot is built to notice. Trends that die in the first minutes are the ones that consume a daily loss.",
          "The cash open and the 8:30 a.m. New York data window are not the same minute. Know which one your symbol responds to. [Gold](/markets/gold) can move on the data. [US30](/markets/us30) cares about the cash open and the day's equity story. [US Oil](/markets/us-oil) adds the inventory calendar, which is not every day.",
        ],
      },
      {
        id: "bot",
        heading: "Telling a bot which hours exist",
        paragraphs: [
          "If the bot is enabled 24 hours, you have chosen every session, including the dead ones. Restrict it to the hours you understand and that the account allows. The [install guide](/tradelocker-trading-bot/install) is where that switch has to be real, not a note on your desk.",
          "A prop firm may flatten you at its own daily reset. That reset can slice a session in half. Read [daily loss limits](/prop-firm-trading/daily-loss-limits) so the bot is not still working after the account has stopped.",
        ],
      },
      {
        id: "markets",
        heading: "Match the clock to the market",
        paragraphs: [
          "[USDCAD](/markets/usdcad) overlaps the US and Canada data day and the oil story. Silver can follow gold and then exaggerate it. Copying a NAS100 New York template onto silver without reading the [silver page](/markets/silver) is how the 'same strategy' looks random.",
          "When briefs exist, they will name the session bias for that date. The [briefs index](/briefs) is empty on purpose until those notes are written. Do not invent a bias from a stale page.",
        ],
      },
      {
        id: "skip",
        heading: "Sessions worth skipping",
        paragraphs: [
          "Skip the hour you cannot watch if the account can lose its daily limit in that hour. Skip a news embargo if the agreement says to. Skip a holiday session where the spread is a tax. None of those skips require a new indicator.",
          "The bot that implements the clocks we do use is [Quant Protocol](/tradelocker-trading-bot). Turning it on for a session you have not named is the mistake this page is about.",
        ],
      },
      {
        id: "handoff",
        heading: "What the handoff looks like",
        paragraphs: [
          "Asia often builds a high and a low that New York either accepts or breaks. The handoff is not a signal by itself. It is a place to look. If you trade gold, London may already have done the work before New York opens, which is why the [gold page](/markets/gold) refuses to copy the NAS100 clock. If you trade an index, the cash open can ignore the overnight range or launch from it. Write which of those you are willing to trade before you leave a bot on 'all sessions' because the toggle was easier than a decision.",
          "Name the end of the session too. A trend filter does not know your firm wants you flat. If the rule is flat by the close, the close wins even when the filter is still long. Overnight gap risk is a different product from a session trade. Do not discover that in the morning with a prop drawdown email. The [glossary](/glossary#session) keeps the definition to one paragraph. The [prop pages](/prop-firm-trading) are where a session rule and a daily loss rule meet. Use both clocks: the market's, and the account's. If you cannot name the end time, you have not chosen a session yet. Write the clock in your own words before you touch the bot's inputs. A session without an end time is just the whole day.",
        ],
      },
    ],
    links: [
      { href: "/strategies", label: "Strategy hub" },
      { href: "/markets", label: "Market-by-market session notes" },
      { href: "/tradelocker-trading-bot", label: "TradeLocker bot" },
      { href: "/glossary#session", label: "Session definition" },
    ],
    faqs: [
      {
        question: "Do you trade the London open as its own system?",
        answer:
          "London matters for gold and for the handoff into New York. The clocks we center are Asia and New York. Read the market page before you add a third window.",
      },
    ],
  },
  {
    path: "/strategies/level-based-trading",
    title: "Level-Based Trading Setups",
    description:
      "Use prior highs, lows, and session boundaries as levels. How they work with SuperTrend on a TradeLocker bot, without secret zones.",
    keyword: "level based trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Level-based trading",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, { name: "Levels", path: "/strategies/level-based-trading" }),
    intro: [
      "A level is a price other traders can also see: a prior high, a prior low, or the edge of a session range. Quant Protocol treats those prices as places a [SuperTrend](/strategies/supertrend) idea is either confirmed or wrong.",
      "This is not an order-block essay and not a hidden liquidity map. Those pages were removed. If you need a line you could point at on a shared screen, it belongs here. The [strategy hub](/strategies) is the parent.",
    ],
    sections: [
      {
        id: "which",
        heading: "Which levels are worth marking",
        paragraphs: [
          "Mark the Asia range high and low if you use that session as a map. Mark the prior day's high and low. Mark a swing that the [New York open](/strategies/session-trading) has to deal with. Three lines are enough. Thirty lines are camouflage.",
          "Do not mark a level because a template said every opening print matters. If price did not respond there last time you traded that symbol, it is a decoration. [Gold](/markets/gold) respects different distances than [NAS100](/markets/nas100) because the tick and the news are different.",
        ],
      },
      {
        id: "join",
        heading: "Joining and invalidating",
        paragraphs: [
          "A trend filter that agrees with a break, and a retest that holds, is the plain version of a level trade. A break that closes back inside the range is the plain version of a failure. You do not need a new noun for either.",
          "The stop goes where the idea is wrong, beyond the level, and [size](/prop-firm-trading/position-sizing) shrinks until that stop fits the daily loss. If it cannot shrink enough, the level was too far. Skip it.",
        ],
      },
      {
        id: "bot",
        heading: "What the bot can see",
        paragraphs: [
          "A bot can see prices you define. It cannot see the story you told yourself about a wick. When you automate, the level rule has to be a number: prior day high, session high, a distance from it. Vague 'around there' does not compile.",
          "That is also the test of a [custom bot](/tradelocker-trading-bot/custom-development) brief. If you cannot write the level as a rule, we cannot build it. The off-the-shelf [Quant Protocol](/tradelocker-trading-bot) bot stays with the session and trend rules we already ship.",
        ],
      },
      {
        id: "news",
        heading: "Levels and news",
        paragraphs: [
          "A level can vanish in one data candle. The stop you measured a minute earlier is then a fantasy fill. If the agreement or your own rule says stand down for the release, the level does not overrule that. [US Oil](/markets/us-oil) inventory days are the textbook case.",
          "After the candle, redraw. Yesterday's high may no longer be the price anyone cares about. Update the [brief](/briefs) style of note for yourself even before we publish daily briefs: instrument, level, news, bias.",
        ],
      },
      {
        id: "practice",
        heading: "A small practice",
        paragraphs: [
          "For five sessions, mark only prior day high, prior day low, and the session you trade. Write whether SuperTrend agreed. Do not add a trade in the journal unless those two things were true or you are recording a mistake on purpose. You will learn faster than with a full indicator stack.",
          "Then decide if you want the bot to enforce the boredom. That product decision lives on the [bot page](/tradelocker-trading-bot), at $199 a month or $1,499 for 12 months. The practice itself is free.",
        ],
      },
      {
        id: "not-hidden",
        heading: "Levels you are not allowed to invent",
        paragraphs: [
          "If you cannot point at the high or the low on a chart a stranger can open, it is not a level in this system. A number from a private group, a measured move to a round target, or a zone that only appears after the trade worked, does not count. Those tools may exist in the wider industry. They are not what Quant Protocol is built on, and they are not coming back as a guide on this site. The [glossary definition](/glossary#level) is deliberately boring. Boredom is the filter. When a brief is eventually published, it will be held to the same standard: a price that already printed, on a named instrument, on a dated note.",
          "Stops belong on the other side of that price, at a distance you converted into money. If the distance is so far that one loss breaks the daily limit, the level is real and the size is wrong. Fix the size. Do not drag the level closer so the picture looks brave. [Position sizing](/prop-firm-trading/position-sizing) is the arithmetic. News can jump the level entirely. On those days the plan is to be flat, which the [US Oil](/markets/us-oil) page states outright and the other market pages imply whenever a scheduled print can gap the book. A level is a reference. It is not a shield. Mark it before the session, not after the trade has already worked. A level found afterward is a story, and stories are not a stop. Mark the price first.",
        ],
      },
    ],
    links: [
      { href: "/strategies/session-trading", label: "Session highs and lows" },
      { href: "/strategies/supertrend", label: "SuperTrend filter" },
      { href: "/glossary#level", label: "Level definition" },
    ],
    faqs: [
      {
        question: "Are levels the same as support and resistance?",
        answer:
          "Yes, in plain language. We mean prices the market has already printed, not a forecast of a number it owes you.",
      },
    ],
  },
  {
    path: "/strategies/adx-squeeze",
    title: "ADX, DI, and Squeeze Momentum",
    description:
      "Use ADX and DI to tell a trend from a range, and a squeeze to spot compression. Context for SuperTrend, not a buy signal.",
    keyword: "ADX trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "ADX, DI, and squeeze momentum",
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, { name: "ADX and squeeze", path: "/strategies/adx-squeeze" }),
    intro: [
      "ADX tries to measure how trendy a market is. The plus and minus directional lines try to say which way. A squeeze tries to show when range has compressed. Quant Protocol's main filter is still [SuperTrend](/strategies/supertrend). These tools are how you decide the flip is worth listening to.",
      "No threshold on this page is a promise. 'ADX above 25' is a classroom example, not a law. The [strategy hub](/strategies) explains why we bother with context at all.",
    ],
    sections: [
      {
        id: "adx",
        heading: "ADX without the folklore",
        paragraphs: [
          "ADX rises when directional movement dominates recent bars. It does not, by itself, say up or down. A high ADX can be a strong downtrend. People lose money forgetting that and buying because the number looks 'strong.'",
          "A low ADX is a range warning. SuperTrend flips in that regime are the expensive kind. Skipping them is a strategy. Forcing a trade because you have not traded today is not.",
        ],
      },
      {
        id: "di",
        heading: "The directional lines",
        paragraphs: [
          "Plus DI above minus DI is the usual 'up' label. The cross can happen late, just like a moving average. Use it as agreement with a [level](/strategies/level-based-trading) and a session, not as a surprise entry in the middle of a candle.",
          "On a fast [New York open](/strategies/session-trading), DI will thrash. Waiting for a close is the same discipline SuperTrend already asked for. Intrabar crosses are noise with a formula.",
        ],
      },
      {
        id: "squeeze",
        heading: "What a squeeze is for",
        paragraphs: [
          "A squeeze marks compression: volatility bands inside a longer measure of range, in the popular version of the idea. Compression can break either way. The tool does not owe you a direction. Direction still comes from the trend filter and the level that breaks.",
          "A failed break out of compression is a normal outcome. If your size assumed the break would run, you sized a story. [Position sizing](/prop-firm-trading/position-sizing) should assume the failure fits under the daily loss.",
        ],
      },
      {
        id: "together",
        heading: "Using them together without a cockpit",
        paragraphs: [
          "One trend filter, one context tool, one level. If ADX says range, stand down even if SuperTrend just flipped. If a squeeze fires in the middle of a dead [Asia](/strategies/session-trading) hour on NAS100, be suspicious. The [NAS100 page](/markets/nas100) tells you when that market usually wakes up.",
          "Do not stack five momentum tools that all redraw. You will always find one that agrees with the trade you wanted. That is not confirmation. That is shopping.",
        ],
      },
      {
        id: "bot",
        heading: "What this means for automation",
        paragraphs: [
          "Anything you automate has to be a rule: a minimum ADX, a session, a level break on a close. If you cannot write it, leave it as a manual veto and stay at the screen. [Quant Protocol](/tradelocker-trading-bot) ships the trend, session, and level approach. Extra filters are a [custom](/custom-bots) conversation from $349, not a toggle we imply exists.",
          "Context tools do not create an edge by being added. They only stop some of the trades the primary tool would have taken. Fewer trades can still lose. The point is losing in the conditions you refused to trade.",
        ],
      },
      {
        id: "textbook",
        heading: "Textbook numbers are not our settings",
        paragraphs: [
          "You will see ADX 'above 25' repeated across the internet as if it were a law. It is a textbook illustration of 'this reading is no longer tiny.' It is not a Quicksilver input, not a published preset, and not a promise that 25 separates winners from losers on NAS100 or gold. DI crosses have the same problem. They describe which side moved more. They do not know your daily loss limit. A squeeze, however you draw it, only says the range got tight. Tight ranges can resolve in the direction you did not want, or they can stay tight and grind a trailing filter to death.",
          "Use the tools as a veto you can write in a sentence: 'I will not enable the session if the range is still inside yesterday's Asia high and low and the trend reading is dead.' If you cannot finish the sentence without a secret number, you do not have a rule yet. Leave the chart alone or talk about a [custom bot](/custom-bots) only after the sentence exists. The [SuperTrend page](/strategies/supertrend) stays the primary idea. This page is the reason you sometimes do not take it. The [glossary](/glossary#adx) points here so the short definition does not grow a fake threshold. A veto you cannot say out loud is a feeling, and feelings are a poor input for a bot. Write the veto next to the session you already named, then leave the textbook threshold out of it. The point of this page is fewer trades in dead ranges, not a new number to optimize after one loss. Leave the threshold off the chart.",
        ],
      },
    ],
    links: [
      { href: "/strategies/supertrend", label: "SuperTrend" },
      { href: "/strategies", label: "Strategy hub" },
      { href: "/glossary", label: "Glossary entries for ADX and sessions" },
    ],
    faqs: [
      {
        question: "Is ADX above 25 the Quicksilver rule?",
        answer:
          "No. It is a common textbook illustration. Do not treat it as our published setting or as a guarantee of a trend.",
      },
    ],
  },
];
