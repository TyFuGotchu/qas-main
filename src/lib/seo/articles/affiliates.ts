import type { SeoPage } from "@/lib/seo/article";
import { crumbs, UPDATED } from "@/lib/seo/articles/shared";

const FILE = "src/lib/seo/articles/affiliates.ts";

export const affiliatePages: SeoPage[] = [
  {
    path: "/affiliates",
    title: "Quicksilver Affiliate Program | 30% Recurring",
    description:
      "Join the Quicksilver affiliate program on Whop. Earn 30% of every payment while your referral stays subscribed. No income promise.",
    keyword: "trading bot affiliate program",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Quicksilver affiliate program — 30% recurring commission",
    kind: "article",
    minWords: 1500,
    cta: "affiliate",
    showAffiliateLink: true,
    crumbs: crumbs({ name: "Affiliates", path: "/affiliates" }),
    intro: [
      "The Quicksilver affiliate program pays 30% of every payment from a member you refer, for as long as that member stays subscribed. Whop runs the tracking and the payout. This site does not run a second $5 referral balance.",
      "Thirty percent is the commission rate. It is not a forecast of what you will earn. If someone tells you this program pays a salary, a monthly dollar target, or a share of trading profits, they are wrong. You are paid a percent of the subscription, and only while it continues.",
    ],
    sections: [
      {
        id: "how",
        heading: "How it works",
        paragraphs: [
          "You join through Whop, not through an invite code on this website. Whop gives you a link. You share that link. When someone buys through it, Whop attributes the sale and pays the commission on the schedule Whop shows in your affiliate account.",
          "The button on this page opens the Quicksilver affiliate page on Whop. Apply there. That join URL is the one this site publishes, including on the FAQ and in llms.txt, so the button does not point at the store by mistake.",
          "A referral has to be a real subscription. A click is not a commission. A free Prop Firm Protocol download is not a paid plan. Commission applies to payments on the paid offers you are allowed to promote, for as long as that customer keeps paying. If they cancel, the recurring commission on future payments stops.",
        ],
      },
      {
        id: "what",
        heading: "What you are promoting",
        paragraphs: [
          "The main product is [Quant Protocol](/tradelocker-trading-bot), an automated trading bot for TradeLocker. It is $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal. 1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions. Quant Protocol + Setup & Guidance Session is $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days.",
          "Custom bot builds start at $349 and begin as an inquiry, not as a one-click checkout. Talk about them as a scoped build. Do not invent a price above the floor. The free Prop Firm Protocol is a lead magnet on Whop. It is fine to mention it. It is not a paid commission by itself unless Whop shows a payment.",
          "You are not promoting a broker, a prop firm, or a signal room. Quicksilver does not hold trading funds. Point people at the [pricing page](/pricing) and the bot page so the numbers they see match the numbers you say.",
        ],
      },
      {
        id: "who",
        heading: "Who it is for",
        paragraphs: [
          "It fits trading educators, signal groups, Discord servers, Telegram channels, X accounts, and YouTubers who already talk to people interested in TradeLocker, algos, or prop-account process. It also fits prop firm traders who explain risk rules and would rather link a tool than pretend to be a broker.",
          "It does not fit a traffic source you do not control, a bought list of emails, or a page that promises trading income. If your audience wants a 'pass your challenge' guarantee, do not send them here with that sentence. Our [prop firm trading](/prop-firm-trading) pages refuse that guarantee on purpose.",
          "You do not need to be a customer to read this page. You do need to follow Whop's affiliate terms and the rules below. If Whop declines an application, we cannot override that from this website.",
        ],
      },
      {
        id: "payouts",
        heading: "How payouts work",
        paragraphs: [
          "Whop pays affiliates. Quicksilver does not send a second PayPal transfer for the same sale. The old site cash-out route is off and returns a 'gone' response. Do not ask support to wire a $5 signup bonus. That program is closed.",
          "The rate is 30% of the payment, recurring while the referred member stays subscribed. A $199 month is not a number you should multiply by a dream audience. We will not publish 'earn $X a month' because we do not know your traffic, and a sample month would be a promise.",
          "Taxes, thresholds, and payout methods are whatever Whop shows in the affiliate dashboard. If a payout looks wrong, start with Whop's report for that referral, then email support with the date and the plan. We can look at whether the product matched. We cannot invent a conversion Whop did not record.",
        ],
      },
      {
        id: "rules",
        heading: "Promo rules",
        paragraphs: [
          "Say what is true. Quant Protocol is a TradeLocker bot. The price is $199 a month or $1,499 for 12 months with no auto-renewal. The commission is 30% recurring while the member stays subscribed. The software is education and a tool. Trading can lose money.",
          "Do not promise profits, win rates, funded-account passes, or income from the affiliate link. Do not use fake dashboards, purchased results, or someone else's payout as if it were yours. Do not say Quicksilver is a broker or a prop firm. Do not imply a lifetime plan or a $39 tier. Those are not for sale.",
          "Do not bid on our brand in a way that impersonates the site, and do not wrap the link in a story about guaranteed returns. Whop can remove an affiliate. We will ask them to if the promotion is a scam. Read the longer note on [recurring commissions](/affiliates/recurring-commissions) and the [program FAQ](/affiliates/faq) before you write a script.",
        ],
        bullets: [
          "Allowed: the price, the 30% rate, the market list, and a link to the bot page.",
          "Not allowed: profit screenshots presented as typical, 'pass your challenge,' or an income calculator.",
          "Not allowed: a second coupon that changes the public price unless we published it.",
        ],
      },
      {
        id: "join",
        heading: "How to join",
        paragraphs: [
          "Use the button on this page. It opens the Quicksilver affiliate page on Whop. Follow Whop's join flow there. You should not need a second page or a homemade redirect.",
          "After you have a link, send people to a page that explains the product. The [TradeLocker bot page](/tradelocker-trading-bot) is the right deep link for the algo. The [academy overview](/academy) is the right link for the course and community. Your Whop link still has to be the thing they click to pay, or the sale is not yours.",
          "If you want ideas for how this rate compares with one-time trading offers, read [trading bot affiliate programs](/affiliates/trading-bot-programs). That guide is about deal structure. It does not rank other companies, and it does not estimate your check.",
        ],
      },
      {
        id: "receipts",
        heading: "What a payment actually is",
        paragraphs: [
          "Thirty percent is calculated on the amount Whop records for that member's payment, not on a number you wish they had spent. A $199 charge every 30 days is one payment. A $1,499 twelve-month plan is also one payment, not twelve commissions stacked on the same day. Mentorship at $179 is one payment for two sessions, not a renewal. The $297 checkout ($98 setup session plus your first $199 month) is one payment today, then 30% of each later $199 charge while that member stays subscribed. The free Prop Firm Protocol is zero, so the commission is zero. If you describe the program as '30% of everything forever, including free downloads,' you are inventing a second program.",
          "When a member cancels, the repeating part stops. When a payment fails, there is nothing to split. When they change email and buy again without your link, attribution can miss. None of those cases become a manual bonus from this website. The old site ledger that tracked a small fixed reward does not pay affiliates and does not cash out. If someone asks you to 'just PayPal the difference,' the answer is no. Whop is the payout system. Quicksilver does not run a second one beside it.",
        ],
      },
      {
        id: "first-link",
        heading: "The first link you should publish",
        paragraphs: [
          "Publish the price, the desktop requirement, and the refusal in the same post as the link. A useful caption is: Quant Protocol is a TradeLocker algo trading bot, $199 a month or $1,499 for 12 months on Whop, desktop app only, not a pass and not financial advice. That caption can sit next to your affiliate link. A caption that says a follower will make a monthly income, or will pass a firm, cannot. The [bot page](/tradelocker-trading-bot) is the page to send curious readers before they pay, so they see the instruments and the risk line without your shorthand.",
          "Keep a second link for people who are not ready to buy. The free protocol is allowed. Say it is a checklist. Do not say it is the bot. If your audience wants the course and the chats, point them at [Academy](/academy) and still send the paid click through Whop. Homemade redirects, coupon codes we did not issue, and screenshots of someone else's payout are how a clean rate turns into a complaint. The [affiliate FAQ](/affiliates/faq) is the short list to reread before a launch post.",
        ],
      },
    ],
    links: [
      { href: "/affiliates/trading-bot-programs", label: "What to look for in a trading bot affiliate program" },
      { href: "/affiliates/recurring-commissions", label: "How recurring commission on trading software works" },
      { href: "/affiliates/faq", label: "Affiliate program questions" },
      { href: "/tradelocker-trading-bot", label: "The bot you are promoting" },
    ],
    faqs: [
      {
        question: "Is 30% a promise of income?",
        answer:
          "No. It is the share of each subscription payment while that member stays subscribed. Your income depends on whether anyone you refer keeps paying. We do not estimate it.",
      },
      {
        question: "Does the old $5 site referral still pay?",
        answer:
          "No. New $5 rewards are not created. PayPal cash-out on this site does not move money. New affiliates use Whop.",
      },
      {
        question: "Do I earn 30% on the free Prop Firm Protocol?",
        answer:
          "The protocol is free. Commission is on payments. If there is no payment, there is no 30%.",
      },
    ],
  },
  {
    path: "/affiliates/trading-bot-programs",
    title: "Trading Bot Affiliate Programs Compared",
    description:
      "How to compare a trading bot affiliate program: recurring rate, what is sold, and banned claims. Quicksilver pays 30% recurring on Whop.",
    keyword: "best trading bot affiliate programs",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "What to compare in trading bot affiliate programs",
    kind: "article",
    minWords: 800,
    cta: "affiliate",
    crumbs: crumbs(
      { name: "Affiliates", path: "/affiliates" },
      { name: "Program comparison", path: "/affiliates/trading-bot-programs" }
    ),
    intro: [
      "People search for the best trading bot affiliate program and find a pile of one-time bounties, short cookies, and income screenshots. This page is a checklist for the structure of a deal. It is not a ranking of other companies, and it does not invent their rates.",
      "The program we run is specific. [Quicksilver's affiliate program](/affiliates) pays 30% of every payment while the referred member stays subscribed, through Whop. Use the checklist, then decide if that structure fits the audience you already have.",
    ],
    sections: [
      {
        id: "rate",
        heading: "Rate versus shape",
        paragraphs: [
          "A high one-time percent can pay less than a smaller percent that repeats. A bounty on the first invoice ends when the first invoice ends. A recurring rate keeps paying on later invoices until the customer cancels. Quicksilver is the second kind: 30% recurring, not a single signup fee.",
          "Do not multiply a rate by a crowd you hope to reach. That slide is how affiliate pages turn into income claims. The only honest sentence is the rate and the duration. Here, duration means while they stay subscribed. It does not mean forever if they cancel.",
        ],
      },
      {
        id: "product",
        heading: "What the click actually sells",
        paragraphs: [
          "Read the product before you read the commission. A bot affiliate link should land on a bot. Quant Protocol is a [TradeLocker algo trading bot](/tradelocker-trading-bot) at $199 every 30 days or $1,499 for 12 months with no auto-renewal. Mentorship is $179 for two sessions, paid once. Setup and guidance is $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days. If a program's landing page is a broker account or a challenge upsell, you are promoting a different business.",
          "Check whether the price you quote is the public price. A private coupon you invented is a support problem, not a marketing idea. The [pricing page](/pricing) is the list.",
        ],
      },
      {
        id: "tracking",
        heading: "Who tracks the sale",
        paragraphs: [
          "Someone has to attribute the payment. Whop does that for this program. This website does not keep a second ledger you can cash out. If a program asks you to trust a screenshot in a Telegram chat, you do not have a program. You have a story.",
          "Ask where the payout is shown, what happens on a refund, and what happens when the subscriber cancels. Those three answers matter more than a banner that says 'highest paying.' We will not guess another vendor's refund window. We will say ours is handled on Whop, and the site [refund page](/refund) points there.",
        ],
      },
      {
        id: "claims",
        heading: "Claims that get a program shut off",
        paragraphs: [
          "Trading products attract banned sentences: guaranteed pass, fixed monthly profit, and 'students made X.' A serious program forbids those because they are false for a tool that can lose. Our [promo rules](/affiliates) forbid them. A program that supplies the fake screenshot is a program to walk away from, even if the percent looks large.",
          "Also walk away from a deal that pays you a cut of trading profits inside a customer account. That is not a software affiliate. It is a different legal mess. Quicksilver pays a percent of the subscription only.",
        ],
      },
      {
        id: "fit",
        heading: "A simple way to choose",
        paragraphs: [
          "Write one line: who you talk to, what you will say, and which URL they pay on. If you talk to TradeLocker traders and you can say the price without a profit claim, this program fits. If you need a dollar promise to get the click, it does not.",
          "The companion page on [recurring commissions](/affiliates/recurring-commissions) explains how to talk about a repeating rate without turning it into a salary. The [FAQ](/affiliates/faq) is the short version. Join from the [affiliate pillar](/affiliates) so the link is the Whop link, not a homemade redirect.",
        ],
      },
      {
        id: "checklist",
        heading: "A checklist before you call a program good",
        paragraphs: [
          "Ask who tracks the sale, who pays, and what happens when the buyer cancels. A program that pays once on a $39 ebook and a program that pays a percent of a subscription are different jobs even if both say 'affiliate.' Ask whether the product can be described without a win rate. Trading software that only converts when you show a profit screenshot is a product you will eventually have to lie about. Ask whether the landing page states the price. If the price is hidden, your audience will blame you when the checkout surprises them. Quicksilver's prices are public: $199 every 30 days, $1,499 for 12 months, $179 once for two mentorship sessions, $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days, custom bots from $349 as an inquiry.",
          "Ask what you are forbidden to say, and treat that list as part of the pay. A high rate with a loose compliance culture is how an account gets banned after the posts are already up. We ban profit promises, income promises, and challenge-pass guarantees. We do not ban a plain explanation of TradeLocker Desktop, the six instruments, or the fact that results are not guaranteed. If another program will not tell you its banned claims in writing, do not fill the gap with a guess about their percentage either. This page compares shapes. It does not crown a winner.",
        ],
      },
    ],
    links: [
      { href: "/affiliates", label: "Quicksilver affiliate program, 30% recurring" },
      { href: "/affiliates/recurring-commissions", label: "How to explain a recurring commission" },
      { href: "/tradelocker-trading-bot", label: "Quant Protocol, the product behind the link" },
    ],
    faqs: [
      {
        question: "Is this a list of the highest paying bot programs?",
        answer:
          "No. It is a checklist. The only rate stated here is Quicksilver's 30% recurring commission on Whop. Other companies' rates are not quoted because we are not their affiliate desk.",
      },
    ],
  },
  {
    path: "/affiliates/recurring-commissions",
    title: "Recurring Commissions for Trading Software",
    description:
      "How a 30% recurring commission works when you promote trading software. What repeats, what stops, and what you must not promise.",
    keyword: "recurring commission trading software",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "How to earn recurring commissions promoting trading software",
    kind: "article",
    minWords: 800,
    cta: "affiliate",
    crumbs: crumbs(
      { name: "Affiliates", path: "/affiliates" },
      { name: "Recurring commissions", path: "/affiliates/recurring-commissions" }
    ),
    intro: [
      "A recurring commission pays you again when the customer pays again. Quicksilver's rate is 30% of each payment while the person you referred stays subscribed. This page is how to explain that without sliding into 'earn $X a month.'",
      "The audience for this is educators and community owners, not a crowd you have not met. The [program page](/affiliates) is the offer. This page is the mechanics and the wording.",
    ],
    sections: [
      {
        id: "repeat",
        heading: "What actually repeats",
        paragraphs: [
          "The subscription repeats. The commission is a percent of that subscription. Quant Protocol at $199 a month can create a commission each month the referral stays on that plan. The 12-month plan is $1,499 once, with no auto-renewal, so you should not describe it as twelve separate monthly checks. Read the plan before you describe the check.",
          "Mentorship at $179 is one payment for two sessions. Setup and guidance is $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days. If you mention those, mention that cadence. A sloppy '30% of everything forever' is how a comment section turns on you.",
        ],
      },
      {
        id: "stops",
        heading: "What makes it stop",
        paragraphs: [
          "Cancellation stops future commissions. A refunded payment is not a payment you should expect to keep. Whop's report is the source. A subscriber who only grabs the free Prop Firm Protocol never starts the clock.",
          "Your own promo can stop the relationship too. If the landing page you wrapped around the link promised a pass or a profit, you created a complaint. Whop can drop the affiliate. We will not defend a page we would not publish. The [rules](/affiliates) are short on purpose.",
        ],
      },
      {
        id: "say",
        heading: "Sentences that stay true",
        paragraphs: [
          "Use: 'If someone subscribes to Quant Protocol through my link and keeps paying, I earn 30% of those payments.' Do not use: 'This link makes $4,000 a month' or 'members pass their challenges.' You do not know either thing, and the second one is the claim our [prop firm pages](/prop-firm-trading) exist to reject.",
          "Show the product. A two-minute explanation of a [TradeLocker bot](/tradelocker-trading-bot), the six markets, and the price is a promotion. A screenshot of a balance is not. Link the [academy](/academy) if you are talking about the course, and keep the pay button on your Whop affiliate link.",
        ],
      },
      {
        id: "where",
        heading: "Where to put the link",
        paragraphs: [
          "Put it where you already teach: a video description, a Discord resources channel, a newsletter that people asked for, or a lesson about session trading that points at a tool. Do not buy a cold email list. Do not spoof the Quicksilver site.",
          "One clear link beats five disguised ones. Tell people it is an affiliate link. The rate can be mentioned. The income cannot be estimated. If you want a model for comparing structures without fake rankings, use the [program checklist](/affiliates/trading-bot-programs).",
        ],
      },
      {
        id: "track",
        heading: "How you know it worked",
        paragraphs: [
          "Look at Whop, not at your memory of who clicked. The dashboard is the list of referrals and payments. This website will not email you a parallel statement for new affiliates. The old PayPal cash-out path does not move money.",
          "If a friend says they bought and you see nothing, ask which email they used at Whop and whether they used your link on that device. Attribution fails when people switch browsers or type the store URL by hand. That is ordinary. It is not a reason to invent a manual bonus.",
        ],
      },
      {
        id: "calendar",
        heading: "A calendar, not a salary",
        paragraphs: [
          "Recurring commission follows the buyer's billing calendar, not yours. If they pay monthly, you have a chance at 30% of that month's payment while they stay. If they pay $1,499 once for 12 months, you have one commission event for that purchase, then nothing until they buy again. If they take mentorship for two weeks and stop, you have two weeks of that product, not a year. Planning content around 'I need this to pay rent on the 1st' fights the shape of the money. The honest plan is a page that keeps explaining the product, plus a link that stays the same, plus an acceptance that some months are quiet.",
          "Say the rate when you are asked. Do not multiply it by an invented audience size. '30% recurring while they stay subscribed' is a complete sentence. 'This pays $4,000 a month' is a different sentence, and it is one we will not support if a buyer or a platform asks where it came from. Point people at the [bot](/tradelocker-trading-bot), the [pricing page](/pricing), and the [program overview](/affiliates). Let Whop be the accountant. Your job is the explanation, without a forecast of either their trading account or your affiliate account.",
        ],
      },
    ],
    links: [
      { href: "/affiliates", label: "Join the Quicksilver affiliate program" },
      { href: "/affiliates/faq", label: "Affiliate questions" },
      { href: "/pricing", label: "Prices you are allowed to quote" },
    ],
    faqs: [
      {
        question: "Can you estimate what 30% recurring will pay me?",
        answer:
          "No. We will not multiply the rate by an imagined audience. The rate is 30% of real payments while those members stay subscribed.",
      },
    ],
  },
  {
    path: "/affiliates/faq",
    title: "Quicksilver Affiliate FAQ",
    description:
      "Answers on the 30% recurring Quicksilver affiliate program: who can join, what pays, what you cannot claim, and how Whop handles payouts.",
    keyword: "Whop affiliate program trading",
    updated: UPDATED,
    sourceFile: FILE,
    h1: "Affiliate program questions",
    kind: "faq",
    minWords: 800,
    cta: "affiliate",
    crumbs: crumbs(
      { name: "Affiliates", path: "/affiliates" },
      { name: "FAQ", path: "/affiliates/faq" }
    ),
    intro: [
      "Short answers for the [Quicksilver affiliate program](/affiliates). The rate is 30% recurring on Whop. The longer pages cover [how to compare programs](/affiliates/trading-bot-programs) and [how recurring commission works](/affiliates/recurring-commissions).",
      "The site-wide [FAQ](/faq) also has an affiliate section plus bot, billing, and risk questions. This page stays on the partner side only.",
    ],
    sections: [
      {
        id: "join",
        heading: "Joining",
        paragraphs: [
          "Join on Whop from the button on the program page. There is no invite code on quicksilveralgo.com and no form that creates a $5 balance. If Whop asks you to sign their affiliate terms, those terms apply. We do not keep a private exception list.",
          "You can promote without being a Quant Protocol subscriber. You still have to describe the product accurately. Read the [bot page](/tradelocker-trading-bot) before you record a video so the desktop-app limit and the price are right.",
        ],
      },
      {
        id: "pay",
        heading: "What pays 30%",
        paragraphs: [
          "Paid checkouts attributed to your link pay 30% of the payment while a subscription stays active. That includes Quant Protocol at $199 every 30 days, the $297 checkout ($98 setup session plus your first $199 month), then $199 every 30 days. Mentorship at $179 is one payment for two sessions when that sale is yours, not a renewal. The 12-month plan is one $1,499 payment and does not auto-renew.",
          "The free Prop Firm Protocol does not pay a commission by itself. A custom bot inquiry is not a sale until there is a payment. Do not quote a commission on a conversation.",
        ],
      },
      {
        id: "banned",
        heading: "What you cannot say",
        paragraphs: [
          "You cannot promise trading profits, a win rate, a challenge pass, or a monthly income from the link. You cannot call Quicksilver a broker or a prop firm. You cannot advertise a lifetime plan or a $39 tier. You cannot revive the old site referral as if it still pays.",
          "You can say the prices, the market list, the 30% rate, and that trading loses money often enough that nobody should expect a result. If your script needs a stronger claim to convert, do not publish the script.",
        ],
      },
      {
        id: "whop",
        heading: "Whop, payouts, and this website",
        paragraphs: [
          "Whop tracks the referral and pays you. This website's old PayPal route is disabled. Support cannot duplicate a payout that Whop already handles, and support cannot pay a sale Whop did not see.",
          "Refunds and cancellations follow Whop. If a payment is reversed, do not expect the commission to survive. The [refund policy](/refund) on this site says purchases are billed on Whop. It is still marked draft for the owner, so quote Whop's own receipt when you talk to a buyer.",
        ],
      },
      {
        id: "audience",
        heading: "Audiences that fit",
        paragraphs: [
          "Educators, signal and process communities, YouTube and X accounts, and traders who already discuss TradeLocker or prop-account rules. The link should sit next to an explanation, not next to a fake balance.",
          "If your audience is shopping for a broker introduction or a specific firm's discount code, this is the wrong program. We do not publish partner broker links on these pages. Send them to the product you can describe, which is the bot, the course, and the community on Whop.",
        ],
      },
      {
        id: "examples",
        heading: "Lines you can say, and lines to cut",
        paragraphs: [
          "You can say Quant Protocol is a TradeLocker bot for NAS100, US30, gold, silver, USDCAD, and US Oil. You can say it needs the desktop app. You can say the price and that billing is on Whop. You can say the affiliate rate is 30% of payments while the member stays subscribed. You can say the free Prop Firm Protocol is a checklist and pays no commission. You can say mentorship is $179 for two sessions, paid once, and is not a custom build. You can link the [FAQ](/faq) and the [refund page](/refund) when someone asks about refunds. Do not invent a policy the Whop receipt does not match.",
          "Cut any line that names a monthly income, a win rate, a payout date, or a firm that will be passed. Cut 'risk free,' 'guaranteed,' and 'lifetime' as a product. Cut screenshots of account equity used as proof. Cut the old $5 site referral as if it were still live. If a caption needs those lines to work, the caption is about a different product than the one we sell. Rewrite it or do not post it. The [program page](/affiliates) is the long version of this rule. This FAQ is the card you keep next to the publish button.",
        ],
      },
    ],
    links: [
      { href: "/affiliates", label: "Affiliate program overview" },
      { href: "/faq", label: "Full site FAQ, including billing and risk" },
      { href: "/about", label: "Who builds Quicksilver" },
    ],
    faqs: [
      {
        question: "Where do I join?",
        answer:
          "On Whop, from the affiliate button on the program page. That button uses the affiliate URL in the site config.",
      },
      {
        question: "Can I also use a personal discount code?",
        answer:
          "Only if we published that code. Do not invent one. The public prices are on the pricing page.",
      },
      {
        question: "What happens if my referral cancels?",
        answer:
          "Future recurring commission on that member stops. Past paid invoices are a Whop question if one of them was refunded.",
      },
      {
        question: "Is the 30% rate going to change on this page without notice?",
        answer:
          "This page states the rate we are offering now: 30% recurring while the member stays subscribed. If the offer changes, this page changes with it. Do not screenshot it as a lifetime contract.",
      },
    ],
  },
];
