import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";

const FILE = "src/lib/seo/articles/prop.ts";

export const propPages: SeoPage[] = [
  {
    path: "/prop-firm-trading",
    title: "Prop Firm Trading Bot Rules | Quicksilver",
    description:
      "Use a TradeLocker bot on a prop account without ignoring daily loss, drawdown, or consistency rules. Free Prop Firm Protocol on Whop.",
    keyword: "automated trading bot for prop firms",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Automated trading on prop firm accounts",
    kind: "article",
    minWords: 1500,
    cta: "prop",
    crumbs: crumbs({ name: "Prop firms", path: "/prop-firm-trading" }),
    intro: [
      "A prop firm account is someone else's rule sheet wrapped around your orders. An automated [TradeLocker bot](/tradelocker-trading-bot) can place those orders. It cannot repeal the daily loss, the max drawdown, or a consistency rule. This page is how to think about automation on that kind of account.",
      "Quicksilver is not a prop firm. We do not issue funded accounts, and we do not promise you will pass a challenge. The free Prop Firm Protocol on Whop is a checklist. Quant Protocol is the bot, sold separately at $199 a month or $1,499 for 12 months.",
    ],
    sections: [
      {
        id: "rules-first",
        heading: "Rules first, bot second",
        paragraphs: [
          "Before you enable a bot, write down the daily loss limit, the maximum drawdown, whether the drawdown trails, and whether one green day can be too large. Those four lines decide more challenges than the entry signal does. If you cannot find them in the firm's current agreement, you are not ready to automate.",
          "Firms change the sheet. A blog post, including this one, goes stale. The agreement in your account portal is the copy that counts. Use these pages to understand the shape of the rules. Use the portal for the number.",
          "Automation makes a rule failure faster, not slower. A manual trader might hesitate. A bot will not. That is useful when the rule is the one you wanted, and expensive when the bot is still on after the daily loss should have stopped you.",
        ],
      },
      {
        id: "daily",
        heading: "Daily loss is a switch, not a suggestion",
        paragraphs: [
          "A daily loss limit ends the session when the account is down by a set amount. Some firms mark it on closed trades. Some include floating loss. The difference matters at the moment a [SuperTrend](/strategies/supertrend) trade is still open. Read the definition before you pick a stop.",
          "Size the bot so a normal losing sequence cannot spend the whole daily limit in one open. The [daily loss page](/prop-firm-trading/daily-loss-limits) walks through that. The [position sizing page](/prop-firm-trading/position-sizing) turns a stop distance into cash. Do both before you connect Quant Protocol.",
          "If the platform can flatten you at the limit, let it. Do not build a workaround that hides the loss or stacks a second account to 'recover' the day. That is how evaluations die and how accounts get closed.",
        ],
      },
      {
        id: "drawdown",
        heading: "Drawdown and consistency",
        paragraphs: [
          "Max drawdown is the depth of the hole from a high-water mark or from the starting balance, depending on the firm. Trailing drawdown moves up when you make money and often does not move back down. A bot that holds a runner can give back open profit and trip a trail you forgot was there.",
          "Consistency rules cap how much of the profit can come from one day. A single news spike that the bot caught can become a problem even though the account is up. That is not the bot 'winning too hard.' It is the rule. If your plan needs one huge day, it does not fit that sheet.",
          "We will not name a firm here or rank them. The point is the category of rule. If a page on this site ever told you a playbook would pass a named challenge, that page was removed. Do not look for it. The replacement is this explanation and the free protocol.",
        ],
      },
      {
        id: "bot",
        heading: "Where Quant Protocol fits",
        paragraphs: [
          "Quant Protocol runs on TradeLocker Desktop. It is aimed at NAS100, US30, gold, silver, USDCAD, and US Oil, with a trend filter, session windows, and levels. A prop account that bans one of those symbols simply cannot run that symbol. Check the symbol list. The [install guide](/tradelocker-trading-bot/install) is the click-path after the rules are written down.",
          "The bot does not know your firm's number. You type risk that fits under the daily loss. If you need a different rule encoded, that is a [custom build](/custom-bots) from $349, and we still will not encode a way to cheat a drawdown.",
          "Mentorship at $179 for two sessions is a person reviewing process. It is not a pass and not a bot license. Keep the invoices separate so you know what you bought.",
        ],
      },
      {
        id: "protocol",
        heading: "The free Prop Firm Protocol",
        paragraphs: [
          "The protocol is on Whop and costs nothing. It is there so a trader can walk a checklist: find the daily loss, find the drawdown, find the consistency clause, confirm the platform is TradeLocker Desktop, and only then talk about a bot. It does not place trades and it does not enroll you with a firm.",
          "Affiliates may mention the protocol as a free starting point. They do not earn 30% on a free download. Commission is on payments, described on the [affiliate page](/affiliates). The wording still cannot say the protocol or the bot will pass anything.",
        ],
      },
      {
        id: "session",
        heading: "Sessions and news still apply",
        paragraphs: [
          "Prop rules do not pause for the New York open. A bot that trades the open can do its day's loss in minutes if size is wrong. Read [session trading](/strategies/session-trading) and the market page for the symbol you will actually enable. [NAS100](/markets/nas100) and [gold](/markets/gold) do not move on the same clock.",
          "Scheduled news can blow a stop past the loss you modeled. Some firms restrict news trading. If yours does, the bot has to be off across that window. 'The strategy wanted the trade' is not a defense when the agreement forbids it.",
        ],
      },
      {
        id: "stop",
        heading: "When to turn the bot off",
        paragraphs: [
          "Turn it off when the daily loss is close, when you do not understand an open position, when the firm emails a rule change you have not read, and when you are tempted to raise size to 'make the day back.' Those are human decisions. Leave them human.",
          "Turn it off if you only installed it because a video promised a payout date. That video was not this site. Come back when you can state the loss limits in money. The [FAQ](/faq) answers the billing side. The [bot page](/tradelocker-trading-bot) answers what the software is.",
        ],
      },
      {
        id: "sheet",
        heading: "Build the rule sheet before the bot",
        paragraphs: [
          "Write four numbers on one page before you enable anything. The daily loss limit. The maximum drawdown from the peak or from the start balance, using the definition in your agreement, not a synonym you prefer. The consistency or best-day rule if one exists, in a sentence you could explain out loud. The news or overnight restriction, including whether a position held through a close counts. If any line is blank, the bot is early. Quant Protocol will not look up your firm's PDF. The [daily loss page](/prop-firm-trading/daily-loss-limits) and the [position sizing page](/prop-firm-trading/position-sizing) are the two worksheets. The free Prop Firm Protocol on Whop is a checklist for the same facts. It is not a pass and it is not the bot.",
          "Then write the session you will allow. Asia and New York are the clocks we explain. A prop account that forbids overnight holds does not care that a trend filter is still long. Flat is a rule. It outranks the indicator. If you trade more than one of the six instruments, decide whether the daily loss is shared across them. Two charts that each risk 'a small amount' can add up to the whole cap. The [markets hub](/markets) is where those symbols are separated so you do not treat gold and NAS100 as the same tick.",
        ],
      },
      {
        id: "after-loss",
        heading: "After a red day",
        paragraphs: [
          "A red day inside the limit is the system working, if you sized it that way. The temptation is to raise size, switch symbols, or turn off the filter that just lost. Do those things only with a written reason that would have made sense yesterday. Revenge is not a reason. A prop account ends more often on the second reaction than on the first loss. Stop when the daily number is hit, even if the clock says the session is still open. The agreement does not give you the rest of the hour as a bonus round.",
          "If the bot did something you cannot explain, turn it off and compare the chart with the [strategy pages](/strategies) before you blame the firm or the software. A SuperTrend flip in a session you enabled is the bot following a rule. A flip you did not know you enabled is an install problem, covered on the [install page](/tradelocker-trading-bot/install). Neither case is a promise that tomorrow recovers today. We do not publish a recovery plan that targets a payout date. There is no such plan on this site. Come back only when the loss limits are numbers you can say without opening the agreement again.",
        ],
      },
    ],
    links: [
      { href: "/prop-firm-trading/daily-loss-limits", label: "Managing daily loss limits" },
      { href: "/prop-firm-trading/position-sizing", label: "Position sizing for funded accounts" },
      { href: "/tradelocker-trading-bot", label: "Quant Protocol on TradeLocker" },
      { href: "/strategies", label: "Strategy notes that sit under the rules" },
    ],
    faqs: [
      {
        question: "Will Quant Protocol pass my challenge?",
        answer:
          "No. Passing is not offered, sold, or implied. A bot can breach a daily loss or a consistency rule. Read the current agreement.",
      },
      {
        question: "Do you recommend a prop firm?",
        answer:
          "These pages explain rule types. They do not sign you up with a firm and they do not rank firms.",
      },
      {
        question: "Is the Prop Firm Protocol the same as the bot?",
        answer:
          "No. The protocol is free on Whop. Quant Protocol is the paid TradeLocker bot.",
      },
    ],
  },
  {
    path: "/prop-firm-trading/daily-loss-limits",
    title: "Managing Daily Loss Limits",
    description:
      "How a daily loss limit ends a session, how floating loss counts, and how to size a TradeLocker bot so one open trade cannot spend it.",
    keyword: "prop firm daily loss limit",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Managing daily loss limits",
    kind: "article",
    minWords: 800,
    cta: "prop",
    crumbs: crumbs(
      { name: "Prop firms", path: "/prop-firm-trading" },
      { name: "Daily loss limits", path: "/prop-firm-trading/daily-loss-limits" }
    ),
    intro: [
      "A daily loss limit is the amount an account is allowed to lose before trading must stop for that day. On a prop evaluation it is often the rule that fails first. This page is how to respect it when a bot can keep sending orders.",
      "Start from the [prop firm trading](/prop-firm-trading) overview if you have not written the rest of the rule sheet down. Then use [position sizing](/prop-firm-trading/position-sizing) so the stop and the limit are the same conversation.",
    ],
    sections: [
      {
        id: "define",
        heading: "Define the limit the way the account does",
        paragraphs: [
          "Some rules use closed trades only. Some use equity, so a floating loss already counts. Some reset at a fixed server time that is not your midnight. Write the definition in one sentence from the current agreement. If the sentence is missing, do not guess. Ask the firm or read the portal again.",
          "A bot does not share your timezone feelings. If the reset is 5 p.m. New York and you think in Asia hours, you can 'start fresh' in a day that has not reset. That is a good way to breach in the first hour.",
        ],
      },
      {
        id: "budget",
        heading: "Budget the limit before the session",
        paragraphs: [
          "Pick a fraction of the daily limit as the most one idea may lose. A common professional habit is to need several losers to reach the cap, not one. The fraction is your choice. The point is that it exists before the [TradeLocker bot](/tradelocker-trading-bot) is enabled.",
          "Example shape, not a recommendation of size: if the daily stop is a number you can afford to hit, one trade's planned loss should be a slice of it. If the planned loss is the whole limit, you have one mistake in the account. Prop sheets rarely forgive that mistake.",
        ],
      },
      {
        id: "float",
        heading: "Open loss counts when the rule says it counts",
        paragraphs: [
          "A SuperTrend trade that is temporarily against you can cross a floating daily loss even if you 'know' it will come back. The firm does not owe you the comeback. If the rule includes floating loss, your stop has to live inside the remaining room, not at a pretty chart level beyond it.",
          "Trail-style drawdown is a different bucket, covered on the pillar page. Do not mix the words. Daily loss is about today. Drawdown is about the life of the account. A bot can trip either.",
        ],
      },
      {
        id: "bot-off",
        heading: "Turning the bot off is part of the system",
        paragraphs: [
          "Decide the flat condition in advance. When the day's loss reaches your fraction, disable new orders. If the firm flattens at the official limit, do not fight the flatten with a second login. Re-read [how the bot is installed](/tradelocker-trading-bot/install) so you know which switch is the real off switch.",
          "News and the New York open are when a quiet plan becomes a full daily loss in one candle. If you trade [NAS100](/markets/nas100) or [US Oil](/markets/us-oil) into a scheduled release, assume the spread can jump. Some agreements forbid that window. Honor the agreement.",
        ],
      },
      {
        id: "after",
        heading: "After a breach",
        paragraphs: [
          "Stop. Do not open a new evaluation in the same hour to win the feeling back. Write what the bot did and whether it matched the rule you thought you coded. A breach can be correct software and a bad size. Those are different problems. Size is the [position sizing](/prop-firm-trading/position-sizing) page. A rule you wanted changed is a [custom bot](/custom-bots) conversation, not a promise we will hide the loss.",
          "The free Prop Firm Protocol is the checklist to run before the next attempt. It still will not pass the account for you. Nothing on this site will.",
        ],
      },
      {
        id: "budget",
        heading: "A loss budget you can say out loud",
        paragraphs: [
          "Split the daily limit into slices before the open, not after the third loss. If the cap is a number you are willing to lose today, decide how many full stops fit inside it. Two full stops is a different day from six. The bot does not know which budget you picked. You know, because you wrote it down. Include commissions and a worse fill than the chart line. A limit that looks intact on the indicator can already be breached once the platform marks the account. Read the platform's number, not your memory of the entry.",
          "Floating loss counts when the agreement says it counts. Traders get this wrong by closing the platform and calling the day unfinished. If the rule marks open risk, an open trade is already spending the budget. Flatten is then a risk decision, not a mood. [Position sizing](/prop-firm-trading/position-sizing) is how the slice stays small enough that one idea cannot spend the whole day. The [parent guide](/prop-firm-trading) is where drawdown, the other cap, sits next to this one. Hitting either cap ends the conversation for that account, even if the strategy page still looks interesting.",
        ],
      },
    ],
    links: [
      { href: "/prop-firm-trading", label: "Prop firm trading rules and automation" },
      { href: "/prop-firm-trading/position-sizing", label: "Position sizing for funded accounts" },
      { href: "/strategies/session-trading", label: "Why the session clock matters" },
    ],
    faqs: [
      {
        question: "Does Quant Protocol track my firm's daily loss for me?",
        answer:
          "No. You set size and you turn the bot off. The firm's platform may flatten you. Confirm that in their rules. The bot is not their risk desk.",
      },
    ],
  },
  {
    path: "/prop-firm-trading/position-sizing",
    title: "Position Sizing for Funded Accounts",
    description:
      "Turn a stop distance into a cash loss before a TradeLocker bot sends the order. Built for daily loss limits and drawdown, not for a challenge guarantee.",
    keyword: "position sizing for funded accounts",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Position sizing for funded accounts",
    kind: "article",
    minWords: 800,
    cta: "prop",
    crumbs: crumbs(
      { name: "Prop firms", path: "/prop-firm-trading" },
      { name: "Position sizing", path: "/prop-firm-trading/position-sizing" }
    ),
    intro: [
      "Position size is how much money a stop loses. On a funded or evaluation account that number has to fit under a [daily loss limit](/prop-firm-trading/daily-loss-limits) and a max drawdown. This page is the arithmetic. It is not a lot-size signal.",
      "Use it with [Quant Protocol](/tradelocker-trading-bot) or with a manual order. The math does not care which finger clicked buy. The [prop firm overview](/prop-firm-trading) is the rule context.",
    ],
    sections: [
      {
        id: "formula",
        heading: "The only formula that matters",
        paragraphs: [
          "Cash at risk equals size times the distance from entry to stop, converted into the account currency. If you cannot write that sentence with your symbol's tick value, you do not have a size yet. You have a guess.",
          "Indices, gold, silver, USDCAD, and oil do not share a tick value. A one-point stop on NAS100 is not a one-point stop on US30, and neither is a ten-cent stop on gold. Look up the contract spec inside TradeLocker for the ticker you will actually trade. The [market pages](/markets) explain behavior, not the broker's dollar-per-tick.",
        ],
      },
      {
        id: "budget",
        heading: "Fit the loss under the daily cap",
        paragraphs: [
          "Choose the most one trade may lose as a fraction of the daily limit. Then choose size so the stop hits that fraction, not the whole cap. If the chart wants a wider stop, size goes down. Traders do the opposite when they are in a hurry, and the daily limit ends the evaluation.",
          "Several open trades share one daily limit. Two 'small' losers plus a floating third can be the whole day. If the bot can hold more than one position, add them before you enable the second symbol.",
        ],
      },
      {
        id: "stop",
        heading: "Put the stop where the idea is wrong",
        paragraphs: [
          "A [level](/strategies/level-based-trading) stop sits beyond the level that should have held. A volatility stop sits beyond the noise of that session. A stop placed only because it makes the lot size look brave is not a stop. It is a wish. Move the size, not the invalidation, when the cash number is too big.",
          "[SuperTrend](/strategies/supertrend) can trail. A trail that starts wide still has a first-stop distance. Size from that first distance. Do not size from the hope that the trail will lock in quickly.",
        ],
      },
      {
        id: "platform",
        heading: "Let the platform constrain you",
        paragraphs: [
          "Minimum lot, lot step, and maximum lot are account facts. If the correct size is below the minimum, you cannot take the trade on that account. Skipping it is the adult choice. Rounding up to the minimum because you want to participate is how a small idea becomes a daily-loss event.",
          "TradeLocker Desktop is where Quant Protocol can run. Confirm the spec there, not on a screenshot from another platform. The [install page](/tradelocker-trading-bot/install) is the order of operations after the size is known.",
        ],
      },
      {
        id: "refuse",
        heading: "What sizing will not do",
        paragraphs: [
          "It will not make a challenge pass. A correctly sized loser is still a loser. A week of them can still breach drawdown. Sizing keeps one mistake from being the whole account. It is not an edge.",
          "We will not publish a 'safe lot' for a named firm. Firms differ, and they change the sheet. Do the arithmetic on your numbers. The free Prop Firm Protocol is a reminder to collect those numbers. The [FAQ](/faq) covers what the bot does and does not include.",
        ],
      },
      {
        id: "switch",
        heading: "When you change symbol, redo the math",
        paragraphs: [
          "A lot that risks a small slice of the daily loss on NAS100 can risk the entire day on gold or silver if you paste it. Oil is another contract. USDCAD is another pip value. The [market pages](/markets) exist so you notice the instrument changed before the bot does. Write the stop distance in price, convert it to money, then choose size so that money is the slice you already named. If you cannot convert it, you are not ready to enable that chart. Guessing a lot because the last symbol 'felt fine' is how a funded account ends on a market you barely trade.",
          "Two positions at once need a shared budget. Half the daily loss on NAS100 plus half on US30 is still the whole day, and the two indexes often move together, so the diversification is smaller than the symbol list suggests. Correlation is not a second account. If the agreement also has a trailing drawdown, a day that survives the daily cap can still push the peak-to-valley number. Size for the tighter of the two limits. The [daily loss page](/prop-firm-trading/daily-loss-limits) is the other half of this worksheet. Neither page will name a firm or a magic lot. If the math feels tedious, that is the point of doing it before the bot is on.",
        ],
      },
    ],
    links: [
      { href: "/prop-firm-trading", label: "Back to prop firm trading rules" },
      { href: "/prop-firm-trading/daily-loss-limits", label: "Daily loss limits" },
      { href: "/markets/gold", label: "How gold sessions change stop distance" },
    ],
    faqs: [
      {
        question: "Can you tell me the lot size for my account?",
        answer:
          "No. Size comes from your stop distance, tick value, and loss limit. Those numbers are on your account, not on this page.",
      },
    ],
  },
];
