import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";

const FILE = "src/lib/seo/articles/markets.ts";
const hub = { name: "Markets", path: "/markets" };

function market(opts: {
  path: string;
  title: string;
  description: string;
  keyword: string;
  h1: string;
  name: string;
  intro: string[];
  sections: SeoPage["sections"];
  links: SeoPage["links"];
  faqs?: SeoPage["faqs"];
}): SeoPage {
  return {
    path: opts.path,
    title: opts.title,
    description: opts.description,
    keyword: opts.keyword,
    updated: UPDATED,
    sourceFile: FILE,
    h1: opts.h1,
    kind: "article",
    minWords: 800,
    cta: "store",
    crumbs: crumbs(hub, { name: opts.name, path: opts.path }),
    intro: opts.intro,
    sections: opts.sections,
    links: opts.links,
    faqs: opts.faqs,
  };
}

export const marketPages: SeoPage[] = [
  {
    path: "/markets",
    title: "Markets We Trade | NAS100, Gold, Oil",
    description:
      "NAS100, US30, gold, silver, USDCAD, and US Oil. How Quicksilver reads sessions, drivers, and news before a TradeLocker bot is enabled.",
    keyword: "NAS100 trading strategy",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Markets Quant Protocol is built around",
    kind: "article",
    minWords: 1500,
    cta: "store",
    crumbs: crumbs(hub),
    intro: [
      "Quant Protocol is aimed at six instruments: NAS100, US30, gold (XAUUSD), silver (XAGUSD), USDCAD, and US Oil. This page is why those six, and how a [TradeLocker bot](/tradelocker-trading-bot) should be pointed at one of them at a time.",
      "Each child page covers the session, the drivers, the news that moves it, and the way we approach it. None of them is a trade alert. Daily notes will collect on the [briefs](/briefs) index when we publish them. That index is empty today.",
    ],
    sections: [
      {
        id: "why",
        heading: "Why a short list",
        paragraphs: [
          "A bot that 'trades everything' is a bot you cannot supervise. Spreads, tick values, and sessions differ. The [position sizing](/prop-firm-trading/position-sizing) math changes with the contract. Six markets are enough to have a specialty and few enough to read.",
          "We did not pick them because a backtest poster said so. Indices cover the US equity open. Metals cover the dollar and real-yield story. USDCAD and US Oil share an energy link and still deserve separate pages because the chart is not the same trade.",
          "If your account uses a different ticker for the same idea, match the specification inside TradeLocker. A cash index and a future are not interchangeable just because the nickname matches.",
        ],
      },
      {
        id: "indices",
        heading: "US indices",
        paragraphs: [
          "[NAS100](/markets/nas100) is the Nasdaq-100 exposure most TradeLocker books label as a US index. It is jumpy at the cash open and around large-cap tech headlines. [US30](/markets/us30) is the Dow exposure: fewer names, still a New York instrument, often a different mood on the same morning.",
          "Both care about the [New York session](/strategies/session-trading). Asia is a map of the overnight range more than a reason to run full size. A [SuperTrend](/strategies/supertrend) flip in a thin hour is the failure mode, not the strategy.",
        ],
      },
      {
        id: "metals",
        heading: "Gold and silver",
        paragraphs: [
          "[Gold](/markets/gold) moves with the dollar, real yields, and scheduled US data, and it can trend in London before New York arrives. [Silver](/markets/silver) often exaggerates gold and then disappoints traders who sized it like gold. The stop distance is not a courtesy copy.",
          "Treat metals as their own session plan. Do not paste the NAS100 template and hope the ticker change is enough.",
        ],
      },
      {
        id: "cad-oil",
        heading: "USDCAD and US Oil",
        paragraphs: [
          "[USDCAD](/markets/usdcad) is a dollar pair with a Canada and oil shadow. [US Oil](/markets/us-oil) is the barrel itself, with an inventory calendar that can ignore your level for one print. They rhyme. They are not the same order.",
          "If a prop account allows only one of them, trade the one it allows. Do not force a synthetic version on a symbol the firm will reject. The [install page](/tradelocker-trading-bot/install) starts by checking the symbol list for that reason.",
        ],
      },
      {
        id: "approach",
        heading: "The approach on every page",
        paragraphs: [
          "The shape repeats so you can compare: when the market is awake, what usually pushes it, which headlines matter, and how a trend filter plus a [level](/strategies/level-based-trading) would be used. The repetition is the point. The facts inside are not copy-pasted.",
          "Risk sits outside the chart. A daily loss limit does not care that oil 'usually' trends on Wednesdays. Read [prop firm rules](/prop-firm-trading) if the account is an evaluation. Read them anyway if the account is your own and you have not written a daily stop.",
          "Community discussion and the course live on Whop. The [academy](/academy) page says what the course is. The market pages stay public so a searcher can read the session notes without a login.",
        ],
      },
      {
        id: "not",
        heading: "What you will not find",
        paragraphs: [
          "No predicted target for tomorrow. No win rate. No 'this bot prints on gold.' When a brief is published it will have a date on it so you can see it expire. An undated target on a marketing page is a stale trade dressed as education.",
          "No ranking of brokers. You bring the TradeLocker account. We bring the bot and the explanation. Prices for the bot are $199 a month or $1,499 for 12 months with no auto-renewal, on the [pricing page](/pricing).",
        ],
      },
      {
        id: "together",
        heading: "They do not diversify just because the symbols differ",
        paragraphs: [
          "NAS100 and US30 are two tickers on the same equity mood more often than they are a hedge. Gold and silver share a metals story, and silver usually exaggerates it. US oil and USDCAD can rhyme on an energy day and ignore each other the next. If you enable three charts because the menu has six names, you may be taking one bet three times. Write the daily loss as a shared number before the second chart goes live. The [position sizing](/prop-firm-trading/position-sizing) page is where that arithmetic lives. This hub only forces you to see the list as a list of risks, not as a basket that cancels itself out.",
          "A prop account makes the overlap stricter. One daily loss cap does not expand because you opened a second symbol. The [prop firm trading](/prop-firm-trading) pages stay generic on purpose. We will not tell you which firm 'fits' these markets. Your agreement already did that, or it did not, and a marketing page cannot repair the gap. If the agreement forbids a symbol, the symbol page is still education. It is not permission.",
        ],
      },
      {
        id: "session-map",
        heading: "A session map, not one clock",
        paragraphs: [
          "Index pages center the US cash session and the New York open, with Asia as the range that came before. Gold and silver need London as well as New York. USDCAD cares about the overlap where both the US and Canada can print data. Oil cares about the inventory clock more than about a generic 'New York open' label. [Session trading](/strategies/session-trading) is the shared vocabulary. Each child page edits the hours. Turning the bot on for 'all day' because the platform allows it skips the only decision these pages are for.",
          "Holiday sessions and the hour after a scheduled print are part of the map. Spreads widen. Levels from the morning fail. The standing instruction on oil, and the implied instruction everywhere else, is to be flat when you cannot afford a bad fill. SuperTrend does not become more valid because the candle was large. Large candles are when the stop you measured is least reliable. Read [levels](/strategies/level-based-trading) with that in mind.",
        ],
      },
      {
        id: "how-to-read",
        heading: "How to read a market page",
        paragraphs: [
          "Each page has the same skeleton: session, drivers, news, approach, and where to go next. Session is the clock. Drivers are the stories traders tell about why the market moves, treated as bias rather than a switch. News is the calendar that can gap the level. Approach is how that fits a trend filter, a level, and a size you recalculate. None of the pages ends with a price target. If you came for 'NAS100 will hit this number,' you are on the wrong site. When [briefs](/briefs) exist, they will be dated notes on top of this skeleton. They are not published yet, and this hub does not pretend otherwise.",
          "Use the approach section as a pre-trade check, not as a signal. If you cannot name the session, the level, and the cash risk, you do not have the approach yet. The [install guide](/tradelocker-trading-bot/install) comes after that sentence is easy, not before. The [Academy](/academy) course walks the same check for people who want it taught once inside Whop. The community chat is not a substitute for the page. A chat line has no canonical version. These pages do.",
        ],
      },
      {
        id: "desktop",
        heading: "Platform limits that apply to every symbol",
        paragraphs: [
          "All six are TradeLocker symbols in the sense that Quant Protocol is a TradeLocker bot. The web app still does not run it. Ticker names vary by broker. Confirm the contract you attached is the one you read about, especially on indices and oil, where the name on a forum and the name in the platform often disagree. The [comparison with MT4 and MT5](/tradelocker-trading-bot/vs-mt4-mt5) matters if you are bringing habits from an old EA. The habit can move. The file cannot. A set file from another platform is not a sizing plan for these six.",
          "Custom work starts at $349 only when the rule is not already this list plus SuperTrend, sessions, and levels. If your brief is 'trade NAS100 in New York with a trend filter,' you are describing the shipped bot. Buy that, at the public price, and skip the inquiry. If your brief is a different rule you can write down, use the [custom bots](/custom-bots) form. Either way the market pages stay the reference for how we talk about the symbols. They are not a performance record and they are not going to grow a seventh instrument because a week was loud. Six markets is the list. A loud week does not add a seventh, and a quiet week does not remove one you already understand. If a symbol is not on the list, this hub is not the place to invent a page for it. Stay with the six and learn one of them properly before you ask for a new symbol.",
        ],
      },
    ],
    links: [
      { href: "/markets/nas100", label: "NAS100" },
      { href: "/markets/us30", label: "US30" },
      { href: "/markets/gold", label: "Gold (XAUUSD)" },
      { href: "/markets/silver", label: "Silver (XAGUSD)" },
      { href: "/markets/usdcad", label: "USDCAD" },
      { href: "/markets/us-oil", label: "US Oil" },
      { href: "/strategies", label: "Strategies these markets use" },
    ],
    faqs: [
      {
        question: "Do you trade other symbols?",
        answer:
          "The public research and the current bot are centered on these six. A different symbol is a custom conversation, not a hidden setting.",
      },
    ],
  },
  market({
    path: "/markets/nas100",
    name: "NAS100",
    title: "NAS100 Trading Strategy and Sessions",
    description:
      "NAS100 session behavior, what moves the Nasdaq-100, and how a SuperTrend TradeLocker bot should treat the cash open.",
    keyword: "NAS100 trading strategy",
    h1: "NAS100 trading: sessions, drivers, and approach",
    intro: [
      "NAS100 is the Nasdaq-100 index exposure on most TradeLocker books. It is one of the six markets [Quant Protocol](/tradelocker-trading-bot) is built around. This page is the session and the drivers, not a call on tomorrow's close.",
      "Read [New York session trading](/strategies/session-trading) next to this. The cash open is the event. Asia is usually just the range you inherit.",
    ],
    sections: [
      {
        id: "session",
        heading: "When NAS100 is actually awake",
        paragraphs: [
          "The US cash session is the liquid part of the day. The open can travel a day's range in minutes. Lunchtime often chops, which is where a lone [SuperTrend](/strategies/supertrend) flip gets expensive. The close can trend again or simply unwind.",
          "Overnight and Asia hours can drift on futures headlines, then mean nothing once New York prints a data candle. If you enable a bot all night, you have accepted those drifts as trades. Write that down or turn the session off.",
        ],
      },
      {
        id: "drivers",
        heading: "What moves it",
        paragraphs: [
          "Large-cap technology earnings, index-level risk appetite, and US rate expectations. A single mega-cap name can drag the index even when the other 99 are quiet. That is a feature of the construction, not a conspiracy.",
          "Yields and the dollar show up here too, but the first chart to look at is still the index and the news calendar for that morning. Do not outsource the morning to a currency narrative you half remember.",
        ],
      },
      {
        id: "news",
        heading: "News that matters",
        paragraphs: [
          "US CPI, payrolls, and FOMC days reprice the whole complex. NAS100 often moves harder than [US30](/markets/us30) on those days because duration and growth stocks care more about the discount rate. Spreads and slippage widen. A stop measured in a quiet hour is not the stop you will get.",
          "Earnings for the largest weights can move the index outside the macro calendar. If you do not know that a major name reports tonight, you do not know your risk. The [briefs](/briefs) template exists so a later note can list that headline next to the levels.",
        ],
      },
      {
        id: "approach",
        heading: "How we approach it",
        paragraphs: [
          "Map the overnight high and low. Let New York decide whether they break. Use SuperTrend as the direction filter and a [level](/strategies/level-based-trading) as the place the idea is wrong. Size from that stop so one open loss fits inside the [daily limit](/prop-firm-trading/daily-loss-limits).",
          "Skip the trade when ADX says the morning is a range. The [ADX page](/strategies/adx-squeeze) is the context, not a second strategy. One index, one session, one size.",
        ],
      },
      {
        id: "bot",
        heading: "Bot and community",
        paragraphs: [
          "Attach the bot only after the symbol on your account is the NAS100 you meant. Tickers differ. The [install steps](/tradelocker-trading-bot/install) start there. The product is $199 a month or $1,499 for 12 months if you want it executed this way.",
          "Discussion of the session belongs in the Whop community, not in a promised profit thread. The [academy](/academy) is the course. This page stays the reference.",
        ],
      },
      {
        id: "cash",
        heading: "The cash session is the product",
        paragraphs: [
          "NAS100 can drift overnight and then do its real work after the US cash open. A bot left on through Asia will collect flips that have nothing to do with the session you think you trade. Write the window in the platform and leave the other hours off. The overnight high and low are still useful. They are levels for New York to accept or break. They are not a reason to be in the trade at 3 a.m. [Session trading](/strategies/session-trading) is the general version of this paragraph. This page is the index-specific one.",
          "Tech earnings and the big US data prints (CPI, payrolls, the FOMC) can make the open a gap instead of a decision. On those mornings the prior level is a picture, not a fill you are owed. If a prop rule says stand down for news, stand down. The trend filter does not outrank the agreement. [US30](/markets/us30) will often move with this index. Treating both as full size is one equity bet with two tickets. Pick the chart you understand, or split a single daily loss across them on purpose.",
        ],
      },
      {
        id: "spec",
        heading: "Confirm the contract before you trust a lot",
        paragraphs: [
          "Brokers label the Nasdaq-linked product in more than one way. The dollar value of a point is not a universal constant, and it is not the same as gold's tick. Before you enable Quant Protocol, read the symbol specification inside TradeLocker Desktop and convert one stop into account currency. If you cannot, you are guessing. The [sizing page](/prop-firm-trading/position-sizing) is the worksheet. We will not publish a lot size here, because your spec and your daily loss are not ours.",
          "After the spec is clear, the approach is ordinary. Direction from SuperTrend, invalidation beyond a prior high or low or the session boundary, size from the cash risk, hours limited to the session you named. Skip the lunch chop if all it does is flip the filter. The [ADX note](/strategies/adx-squeeze) is a way to notice that chop without inventing a new strategy. Nothing in that routine is a forecast of where NAS100 'should' close. If the cash open is the only window you understand, leave the other hours off and say so in your own notes.",
        ],
      },
    ],
    links: [
      { href: "/markets/us30", label: "US30, the other US index" },
      { href: "/markets", label: "All six markets" },
      { href: "/strategies/session-trading", label: "Asia and New York opens" },
    ],
    faqs: [
      {
        question: "Is NAS100 the same as the Nasdaq futures contract?",
        answer:
          "Traders use the name for Nasdaq-100 exposure. Your platform's specification is the contract you actually have. Read it inside TradeLocker before you size.",
      },
    ],
  }),
  market({
    path: "/markets/us30",
    name: "US30",
    title: "US30 Trading Sessions and Drivers",
    description:
      "US30 session behavior, how the Dow differs from NAS100, and how a trend bot should treat the New York cash open.",
    keyword: "US30 trading strategy",
    h1: "US30 trading: sessions, drivers, and approach",
    intro: [
      "US30 is the Dow-style index on TradeLocker. It shares a clock with [NAS100](/markets/nas100) and not always a direction. [Quant Protocol](/tradelocker-trading-bot) can be pointed at it. This page is how the day usually behaves.",
    ],
    sections: [
      {
        id: "session",
        heading: "Session behavior",
        paragraphs: [
          "New York cash hours are the market. The open is where overnight inventory meets stock-market orders. Midday can stall. A bot left on through the stall will manufacture [SuperTrend](/strategies/supertrend) flips.",
          "Asia is a reference range. Trading it at full size because NAS100 'might' move is not a US30 plan. Name the session in the [install](/tradelocker-trading-bot/install) or accept the whole day.",
        ],
      },
      {
        id: "drivers",
        heading: "Drivers",
        paragraphs: [
          "The Dow is a narrower, price-weighted set of large companies. A single industrial or financial name can matter more than it would inside NAS100. The macro tape still matters: yields, the dollar, and risk appetite.",
          "On a day when tech is the whole story, US30 can lag or diverge. That divergence is information. It is not a signal to double size because 'it has to catch up.' It does not have to.",
        ],
      },
      {
        id: "news",
        heading: "News",
        paragraphs: [
          "The same US data calendar that hits NAS100 hits US30. The reaction can be smaller or slower, and sometimes it is the cleaner trend. You only know which after the candle. Do not pre-commit both index bots at a size that assumes both will pay.",
          "If both positions can be open, add the cash at risk before the open. Two indices are one equity bet with two tickets. The [daily loss](/prop-firm-trading/daily-loss-limits) does not give you a discount for correlation.",
        ],
      },
      {
        id: "approach",
        heading: "Approach",
        paragraphs: [
          "Overnight high and low, New York decision, SuperTrend for direction, level for invalidation, size from the stop. Same skeleton as NAS100, different contract spec. Look up the tick value. Do not reuse the NAS100 lot.",
          "[Level-based](/strategies/level-based-trading) highs from the prior cash session are the lines worth marking. A pile of intraday wicks is not.",
        ],
      },
      {
        id: "next",
        heading: "Where to go next",
        paragraphs: [
          "Compare the morning with the [NAS100 page](/markets/nas100) so you notice when the two indexes disagree. Then decide if the bot should be on either. The [markets hub](/markets) lists the other four instruments.",
          "Community notes and the course are on Whop. The [academy](/academy) explains the course. Briefs, when published, will say which index had the level that mattered that day.",
        ],
      },
      {
        id: "dow",
        heading: "A different index, not a smaller NAS100",
        paragraphs: [
          "US30 is the Dow-style exposure on TradeLocker, under whatever ticker your broker uses. It shares the US cash clock with NAS100 and then diverges when a handful of high-priced names dominate the Dow and the Nasdaq is busy with a different story. Copying the NAS100 lot onto US30 is a second mistake on top of the correlation. The point value is different. Recalculate or do not enable the chart. The [NAS100 page](/markets/nas100) is the comparison, not the template to paste.",
          "The session advice matches the other index: Asia can set a range, New York decides, and a holiday open is a spread trap. Earnings that move one industrial name can jerk US30 without a matching move in the Nasdaq product. That is a feature of the index, not a signal we will call. If you cannot watch both, pick one. Two indexes plus a full gold position on a macro morning is how a 'diversified' book hits one daily loss together. Pick the index whose specification you have already converted into money, and leave the other chart off until that sentence is easy. Easy means you can say the dollar risk without opening a calculator twice. The [prop pages](/prop-firm-trading) are where that shared cap is explained without naming a firm.",
        ],
      },
      {
        id: "approach-detail",
        heading: "Approach on this index",
        paragraphs: [
          "Use the same skeleton as the other markets and change the inputs that are actually different. SuperTrend for direction. A level from the prior session high, low, or the cash-open range. A stop distance converted with this symbol's specification. A session that ends when your rule says flat, even if the filter is still long. News mornings are optional only if the account rules and your own loss budget both allow a gap. If either one says no, the bot stays off. There is no US30 preset published on this site, and there will not be a 'safe' point value, because we do not know your contract.",
          "When the two indexes disagree, that disagreement is information about concentration, not a pair trade we are teaching. This bot is not a market-neutral spread between NAS100 and US30. If that is the strategy you want, it is a different brief, and it belongs on the [custom bots](/custom-bots) form only if you can specify the hedge in sentences. Most readers should trade one index, link the other page for context, and leave the second chart dark. The [markets hub](/markets) lists the other four so the menu stays complete without becoming a mandate to trade all of it.",
        ],
      },
    ],
    links: [
      { href: "/markets/nas100", label: "NAS100" },
      { href: "/markets", label: "All markets" },
      { href: "/tradelocker-trading-bot", label: "TradeLocker bot" },
    ],
  }),
  market({
    path: "/markets/gold",
    name: "Gold",
    title: "Gold Trading Bot and XAUUSD Sessions",
    description:
      "XAUUSD session behavior, the dollar and data that move gold, and how Quicksilver approaches it with a TradeLocker bot.",
    keyword: "gold trading bot",
    h1: "Gold (XAUUSD) trading: sessions, drivers, and approach",
    intro: [
      "Gold on TradeLocker is usually XAUUSD. It is one of the six markets for [Quant Protocol](/tradelocker-trading-bot). People search for a gold trading bot and then skip the session. This page is the session.",
    ],
    sections: [
      {
        id: "session",
        heading: "Sessions",
        paragraphs: [
          "London and New York both matter. Asia can trend, but a lot of the decisive candles are European hours and the US data release. A bot that only knows the equity cash open will miss how gold actually spends its day, or it will trade the equity clock out of habit.",
          "Read [session trading](/strategies/session-trading) and then edit the hours. Gold is the reason we do not pretend every symbol shares NAS100's lunch break.",
        ],
      },
      {
        id: "drivers",
        heading: "Drivers",
        paragraphs: [
          "The US dollar and real yields are the standing story. A stronger dollar and higher real yields often pressure gold. That sentence fails often enough that it is a bias, not a switch. Price still has to agree.",
          "Geopolitical shocks gap the metal. A stop through a gap is not filled at the line you drew. [Position size](/prop-firm-trading/position-sizing) has to assume the bad fill, especially if you hold across a headline you know is scheduled.",
        ],
      },
      {
        id: "news",
        heading: "News",
        paragraphs: [
          "CPI, payrolls, and FOMC are the scheduled earthquakes. Gold can move before equities finish deciding. Spreads widen. If your prop agreement restricts news, be flat. The strategy does not outrank the agreement.",
          "After the print, redraw [levels](/strategies/level-based-trading). The pre-news high is sometimes irrelevant ten minutes later. [Silver](/markets/silver) may overshoot the same print. Do not assume the second metal confirms the first.",
        ],
      },
      {
        id: "approach",
        heading: "Approach",
        paragraphs: [
          "SuperTrend for direction, a session you named, a level for the stop, size that survives a widened spread. Skip the chop when [ADX](/strategies/adx-squeeze) says the range is the whole story. One metal at a time until you know the tick value by heart.",
          "The bot does not 'know gold.' It knows the rules you enabled on that chart. If you wanted a gold-only specialist build, say so in a [custom brief](/custom-bots). The off-the-shelf bot is the six-market trend tool.",
        ],
      },
      {
        id: "next",
        heading: "Next",
        paragraphs: [
          "Read silver before you run both metals. Correlation is not a hedge just because both say XAU and XAG. The [markets hub](/markets) keeps the list honest.",
          "Whop has the community and the course. The [academy](/academy) is the outline. The bot is $199 a month or $1,499 for 12 months if this approach is the one you want executed.",
        ],
      },
      {
        id: "london",
        heading: "London is part of the gold day",
        paragraphs: [
          "Equity traders who arrive at gold with a New York-only habit miss the European hours, where a large share of the metal's range is built. Asia can be a drift or a surprise. London is often the first honest book. New York then either extends that move or fades it around US data. If you enable only the equity cash open, say so on purpose. Do not call it 'the gold session' when it is the session you already used for NAS100. [Session trading](/strategies/session-trading) names Asia and New York as our center clocks and leaves London as context. Gold is the market where that context is load-bearing.",
          "The dollar and real yields are the standing narrative. They fail often enough that they are a bias you can write down, not a switch that replaces the chart. A day when yields rise and gold rises too is ordinary. The approach stays price-first: SuperTrend, a level, a size that assumes the spread will widen into CPI or the FOMC. [Silver](/markets/silver) can confirm or overshoot. It is not a second vote you must take. One metal, fully sized for its own stop, is cleaner than two half-understood tickets.",
        ],
      },
      {
        id: "gap",
        heading: "Gaps and the stop you do not get",
        paragraphs: [
          "Gold gaps on geopolitical headlines and on scheduled data. The stop on the chart is a request. The fill is whatever the book offers. Size as if the fill is worse, or be flat across the release. A prop daily loss limit will mark the bad fill, not the line you drew at lunch. This is the practical reason the [daily loss page](/prop-firm-trading/daily-loss-limits) belongs next to a gold bot. The strategy did not 'fail' if the account rule was hit by a gap you chose to hold. You chose the hold.",
          "After the print, redraw levels. The pre-news high can be irrelevant. Chasing the first spike with a tighter stop is how the second spike stops you out and the third spike is the move you wanted. The trend filter will still be there after the spread cools, or it will have flipped, and both outcomes are allowed. We do not publish a gold target. A future [brief](/briefs) might name the day's level and the news clock. It will not name a buy price. Until a brief exists, this page is the standing note, and the [bot](/tradelocker-trading-bot) is unchanged: desktop only, public prices, no pass guarantee.",
        ],
      },
    ],
    links: [
      { href: "/markets/silver", label: "Silver" },
      { href: "/strategies/supertrend", label: "SuperTrend" },
      { href: "/tradelocker-trading-bot", label: "Quant Protocol" },
    ],
    faqs: [
      {
        question: "Is this a gold signal service?",
        answer:
          "No. It explains how we approach XAUUSD. It does not send buy and sell calls.",
      },
    ],
  }),
  market({
    path: "/markets/silver",
    name: "Silver",
    title: "Silver Trading Sessions and XAGUSD",
    description:
      "How silver differs from gold: sessions, volatility, and the drivers that move XAGUSD. Context for a TradeLocker trend bot.",
    keyword: "XAGUSD trading strategy",
    h1: "Silver (XAGUSD) trading: sessions, drivers, and approach",
    intro: [
      "Silver is XAGUSD on most TradeLocker platforms. It often moves with [gold](/markets/gold) and then runs farther. [Quant Protocol](/tradelocker-trading-bot) includes it in the six-market list. Size it as its own contract.",
    ],
    sections: [
      {
        id: "session",
        heading: "Sessions",
        paragraphs: [
          "The active hours rhyme with gold: London through New York, with Asia sometimes noisy and thin. Thin books plus a tight SuperTrend is a flap of flips. If you enable silver, use the same skepticism you would use on a dead NAS100 hour, and then add more, because the range can be wider.",
          "Name the hours in the platform. 'Whenever gold moves' is not a session a bot can read.",
        ],
      },
      {
        id: "drivers",
        heading: "Drivers",
        paragraphs: [
          "Monetary drivers overlap gold: dollar, real yields, and the US data calendar. Silver also has an industrial story, so a growth scare can hit it differently. Do not assume the metals 'must' close the gap.",
          "Volatility is the practical driver for a trader. Stops that looked modest in gold points can be a daily loss in silver if you copied the lot. Recalculate. The [sizing page](/prop-firm-trading/position-sizing) is the worksheet.",
        ],
      },
      {
        id: "news",
        heading: "News",
        paragraphs: [
          "The same macro prints that gap gold can gap silver harder. Inventory or industrial headlines can add a second shove the gold chart does not show. If you only watch one metal, do not pretend you are watching both.",
          "Stand down when the agreement says stand down. A wider candle is not a reason to be clever. It is a reason the stop might fill worse.",
        ],
      },
      {
        id: "approach",
        heading: "Approach",
        paragraphs: [
          "Direction from SuperTrend, invalidation from a [level](/strategies/level-based-trading), size from the silver spec, session limited to hours you have seen this metal move. Skip it when it is only echoing gold with worse spreads.",
          "One metals position is enough until the daily loss can hold two. Correlation makes the second ticket less of a diversifier than the symbol list suggests.",
        ],
      },
      {
        id: "next",
        heading: "Next",
        paragraphs: [
          "Go back to [gold](/markets/gold) and write the difference in one sentence before you enable either bot. Then the [markets hub](/markets) if you are choosing an index instead.",
          "The community on Whop is where session notes belong once you are a member. The [academy](/academy) is the course outline. Nothing here is a performance record.",
        ],
      },
      {
        id: "not-gold",
        heading: "Do not copy the gold ticket",
        paragraphs: [
          "Silver often moves with gold and then runs farther, in both directions. A lot that was a modest risk on XAUUSD can be the whole daily loss on XAGUSD. The industrial story can also shove silver on a day gold is quiet, so the hedge you thought you had is sometimes a second, larger bet. Read the symbol specification. Convert the stop. Then decide if the metal still deserves a chart. The [gold page](/markets/gold) is required reading beside this one, and it is not permission to clone the order.",
          "Sessions rhyme: London through New York, Asia thinner and easier to flip a trailing filter to death. Thin books plus a tight SuperTrend is a series of small losses that a prop cap notices. If you would not watch gold in that hour, do not leave silver on as a satellite. Name the hours. The [sizing worksheet](/prop-firm-trading/position-sizing) is mandatory here in a way it is merely important elsewhere, because the mistake is so common. We will not publish a silver lot to 'make it easy.' Easy is how the copied ticket happens.",
        ],
      },
      {
        id: "one-metal",
        heading: "One metal until the math is boring",
        paragraphs: [
          "Trade gold or trade silver until you can explain, in one sentence, why today's silver stop is a different amount of money. Correlation makes the second metal less of a diversifier than the symbol list suggests. A daily loss shared across both is still one bucket. If that bucket is your prop limit, you do not have two attempts. You have one attempt with extra slippage. The [prop hub](/prop-firm-trading) describes the bucket without naming a firm. Your agreement names the firm. Keep those documents apart from this page.",
          "The approach, once size is honest, matches the other markets. Direction from the trend filter, invalidation from a printed level, session limited to hours you have actually seen this contract move, flat into the same macro prints that gap gold. Industrial headlines can add a shove gold does not show. That is a reason to be smaller, not a reason to be clever. Nothing here is a performance record. The course outline is the [academy](/academy). The product, if you want the rules executed, remains Quant Protocol at the public price on Whop. If the sentence about size is still fuzzy, stay on gold or stay flat. Silver can wait. Waiting is cheaper than discovering the contract size in the middle of a London move you were not watching. The page will still be here after you can say the dollar risk without looking it up. Until then, silver stays a definition, not a ticket.",
        ],
      },
    ],
    links: [
      { href: "/markets/gold", label: "Gold" },
      { href: "/markets", label: "All markets" },
      { href: "/prop-firm-trading/position-sizing", label: "Position sizing" },
    ],
  }),
  market({
    path: "/markets/usdcad",
    name: "USDCAD",
    title: "USDCAD Trading Sessions and Drivers",
    description:
      "USDCAD session behavior, the dollar and oil link, and how a trend-following TradeLocker bot should treat the pair.",
    keyword: "USDCAD trading strategy",
    h1: "USDCAD trading: sessions, drivers, and approach",
    intro: [
      "USDCAD is the US dollar against the Canadian dollar. It sits on the [Quant Protocol](/tradelocker-trading-bot) list because it ties the dollar to energy without being the oil chart itself. Read [US Oil](/markets/us-oil) beside this page, then trade them as two decisions.",
    ],
    sections: [
      {
        id: "session",
        heading: "Sessions",
        paragraphs: [
          "New York hours carry both US and Canadian data. London can move the dollar side. Asia is often a drift. A 24-hour bot on a major pair will collect overnight noise that [SuperTrend](/strategies/supertrend) is happy to flip.",
          "Pick the overlap you understand. [Session trading](/strategies/session-trading) is the vocabulary. USDCAD does not need a unique religion. It needs a clock you will actually respect.",
        ],
      },
      {
        id: "drivers",
        heading: "Drivers",
        paragraphs: [
          "Relative rates and the broad dollar move one leg. Oil and Canada's terms of trade lean on the other. The lean is not a law. Some days the pair ignores crude. Forcing the narrative is how a flat oil day becomes a bad FX trade.",
          "Risk sentiment shows up too. A violent equity open can drag dollar pairs around even when Canada had no news. Check [NAS100](/markets/nas100) as context, not as a hedge you did not size.",
        ],
      },
      {
        id: "news",
        heading: "News",
        paragraphs: [
          "US CPI, payrolls, and the FOMC, plus Bank of Canada decisions and Canadian labor data. Two calendars. If you only watch the US one, you will eventually hold a position into a Canadian print by accident.",
          "Oil inventory days can jolt the pair through a [level](/strategies/level-based-trading) that looked solid. Widen the plan or be flat. Do not tighten the stop to 'get a better price' and then call the stop hunt a mystery.",
        ],
      },
      {
        id: "approach",
        heading: "Approach",
        paragraphs: [
          "Trend filter, named session, level for the stop, size from the pair's pip value. Pip value is not the NAS100 tick. Recalculate every time you switch symbols. The [sizing page](/prop-firm-trading/position-sizing) is deliberately annoying about that.",
          "If the book is a range, ADX will usually say so. Skipping is allowed. The [ADX note](/strategies/adx-squeeze) is there so a flip is not automatic.",
        ],
      },
      {
        id: "next",
        heading: "Next",
        paragraphs: [
          "Read oil so you know when the rhyme is a trap. Then decide if the bot belongs on the pair at all. The [markets list](/markets) is the menu. The community and course are on Whop, outlined on the [academy](/academy) page.",
          "Prices do not change because the symbol is forex. Quant Protocol is still $199 a month or $1,499 for 12 months. The pair is not a separate checkout.",
        ],
      },
      {
        id: "two-calendars",
        heading: "Two calendars, one pair",
        paragraphs: [
          "USDCAD listens to US rates and data and to the Bank of Canada and Canadian labor prints. Traders who only watch the US calendar will eventually hold a position into a Canadian number by accident. Put both on the same note before the week starts. Oil inventory can shove the pair through a level that looked technical. Sometimes crude is ignored. The lean is not a law, which is why this page tells you to read [US Oil](/markets/us-oil) and then still look at the chart. Forcing the energy story onto a quiet FX day is how a narrative becomes a loss.",
          "New York hours carry both data calendars. London can move the dollar leg. Asia is often drift, and a 24-hour SuperTrend will flip that drift into trades you did not mean to take. Pick the overlap you will watch. [Session trading](/strategies/session-trading) is the vocabulary. The pair does not need its own religion. It needs a clock and a pip value. The pip value is not the NAS100 point and it is not gold's tick. Recalculate every time you switch, using the [sizing page](/prop-firm-trading/position-sizing).",
        ],
      },
      {
        id: "fx-habit",
        heading: "Forex habits that do not transfer",
        paragraphs: [
          "A habit from spot FX is to leave the pair on because 'majors are always liquid.' Liquidity is not the same as a session you understand, and it is not permission to ignore a prop overnight rule. If the agreement wants you flat, flat wins over a trend filter that is still long. Another habit is a default lot that felt small on a different pair. Small is a money word, not a lot word. Write the money. If the stop distance in dollars is larger than the slice of daily loss you allowed, the lot is wrong even if the lot number looks familiar.",
          "Risk sentiment can drag the dollar around on an equity open even when Canada had no news. [NAS100](/markets/nas100) is context on those mornings, not a hedge you forgot to size. Do not add the index 'because the dollar is moving' and call it a plan. One chart, one budget, then a second chart only if the budget was split on purpose. The [markets hub](/markets) is the menu. This page is one item. The bot does not become a different product because the symbol is a currency. Desktop only, same prices, same refusal to promise a result. Write the pip value down before the first session, not after the first surprise.",
        ],
      },
    ],
    links: [
      { href: "/markets/us-oil", label: "US Oil" },
      { href: "/markets", label: "All markets" },
      { href: "/strategies/session-trading", label: "Sessions" },
    ],
  }),
  market({
    path: "/markets/us-oil",
    name: "US Oil",
    title: "US Oil Trading Sessions and News",
    description:
      "US Oil session hours, inventory and macro drivers, and how a TradeLocker trend bot should stand down when the print blows the level away.",
    keyword: "US oil trading strategy",
    h1: "US Oil trading: sessions, drivers, and approach",
    intro: [
      "US Oil is the crude contract on TradeLocker, often WTI-style exposure under a local ticker. It is on the [Quant Protocol](/tradelocker-trading-bot) list. Inventory weeks do not behave like ordinary trend weeks. This page is that warning, plus the normal plan.",
    ],
    sections: [
      {
        id: "session",
        heading: "Sessions",
        paragraphs: [
          "New York energy hours and the London crossover are when the book is usually honest. Off hours can print a level that disappears when the pit cares. A SuperTrend flip at 2 a.m. is not the same object as a flip after the inventory number.",
          "Use [session rules](/strategies/session-trading). If you cannot name the inventory clock, you are not ready to leave a bot on.",
        ],
      },
      {
        id: "drivers",
        heading: "Drivers",
        paragraphs: [
          "Inventories, OPEC headlines, the broad growth story, and the dollar. [USDCAD](/markets/usdcad) will sometimes react with you and sometimes shrug. Do not use the currency as proof you were right about the barrel.",
          "Trend weeks exist. Spike weeks exist. The strategy does not owe you the first kind. [Trend versus scalp](/strategies/trend-following-vs-scalping) matters here because oil punishes tiny targets when the spread blows out.",
        ],
      },
      {
        id: "news",
        heading: "News",
        paragraphs: [
          "The weekly inventory print is the scheduled ambush. Levels from the morning can be irrelevant. Stops fill late. If your risk plan cannot survive a bad fill, be flat across the print. That is the whole tactic.",
          "Unscheduled supply headlines do the same thing without a calendar reminder. Size as if one of those can happen while you are away, or do not be away. A [daily loss limit](/prop-firm-trading/daily-loss-limits) will not negotiate.",
        ],
      },
      {
        id: "approach",
        heading: "Approach",
        paragraphs: [
          "Outside inventory shocks: direction from SuperTrend, invalidation from a [level](/strategies/level-based-trading), size from the oil spec, session limited to hours with a real book. Inside the print: off, unless you have a written plan for the slippage and the account allows it.",
          "Do not run oil and a full NAS100 position as if they were independent on a growth-scare day. Add the risk. The [markets hub](/markets) is where the six are listed so you remember they can move together.",
        ],
      },
      {
        id: "next",
        heading: "Next",
        paragraphs: [
          "Check the symbol spec in TradeLocker Desktop before you trust a lot size from a forum. The [install guide](/tradelocker-trading-bot/install) is the sequence. The course and the community are on Whop. The [academy](/academy) says what the course covers.",
          "A later [brief](/briefs) can list the inventory level and the bias for that week. Until one is published, this page is the standing note, and it has no price target on it.",
        ],
      },
      {
        id: "inventory",
        heading: "The inventory print is a stand-down",
        paragraphs: [
          "Once a week the inventory number can make the morning's level irrelevant in one candle. Stops fill late. Spreads widen. A SuperTrend flip through that candle is not a cleaner signal. It is a coin flip with worse microstructure. The default is off. Be flat unless you have sized for the slippage and the account rules explicitly allow the trade. 'The bot was already on' is not a plan. Turn it off before the print, on a clock you wrote down, not when the candle is already moving. [USDCAD](/markets/usdcad) may react with the barrel or may shrug. Do not use the currency as proof you were right.",
          "Unscheduled supply headlines do the same thing without a reminder. If you cannot watch, size as if one of those can happen, or do not hold. A [daily loss limit](/prop-firm-trading/daily-loss-limits) will not negotiate with OPEC. Trend weeks in oil are real. Spike weeks are also real. The strategy does not owe you the quiet kind. [Trend following versus scalping](/strategies/trend-following-vs-scalping) matters because tiny targets die when the spread blows out. This bot is the slow tool. It is a poor fit for anyone who wants the print itself.",
        ],
      },
      {
        id: "spec-oil",
        heading: "Contract specs and the rest of the book",
        paragraphs: [
          "Confirm the ticker in TradeLocker Desktop before you trust a lot size from a forum or from your old NAS100 chart. Oil's point value is its own number. The [install guide](/tradelocker-trading-bot/install) starts with the symbol on purpose. Attach one chart. If you also run an index, add the risks. A growth scare can hit oil and NAS100 together. That is not two independent ideas. The [markets hub](/markets) lists all six so the overlap is visible before the platform makes it expensive.",
          "Outside the print, the approach is the usual one. Direction from SuperTrend, invalidation from a level that already printed, session limited to hours with a real book, size from a stop you converted into money. Inside the print, off. A later brief can name the level and the clock for that week. It will not name a target price, and this page will not grow one to fill the gap. The course on Whop, outlined at [Academy](/academy), can walk the same stand-down. It cannot repeal it. Results are not guaranteed, and a violent oil week is not evidence that they secretly are.",
        ],
      },
    ],
    links: [
      { href: "/markets/usdcad", label: "USDCAD" },
      { href: "/markets", label: "All markets" },
      { href: "/strategies/level-based-trading", label: "Levels" },
    ],
    faqs: [
      {
        question: "Should the bot run through the inventory print?",
        answer:
          "Not by default. The print can blow through a stop. Be flat unless you have sized for the slippage and the account rules allow the trade.",
      },
    ],
  }),
];
