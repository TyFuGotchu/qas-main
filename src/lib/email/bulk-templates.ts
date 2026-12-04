import { SUPPORT_EMAIL } from "@/lib/support";

const SITE_URL = "https://quicksilveralgo.com";
const LOGIN = `${SITE_URL}/login`;
const PRICING = `${SITE_URL}/pricing`;
const BOT = `${SITE_URL}/tradelocker-trading-bot`;

export interface BulkEmailTemplate {
  id: string;
  label: string;
  description: string;
  defaultAudience: "all" | "free" | "premium" | "onboarded" | "custom";
  subject: string;
  body: string;
}

function signOff(): string {
  return `Ty
Quicksilver Algo Systems

Educational software. Trading is high risk. No guarantees of profit. Quicksilver is not a broker or prop firm.`;
}

export const BULK_EMAIL_TEMPLATES: BulkEmailTemplate[] = [
  {
    id: "tradelocker-bot-access",
    label: "TradeLocker bot requesters (full)",
    description: "Quicksilver Quant Protocol on TradeLocker. $199 per month.",
    defaultAudience: "custom",
    subject: "Quicksilver Quant Protocol — TradeLocker bot",
    body: `Hi,

You asked about the bot.

Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Full access is $199 per month. More bots are included for the same subscribers as they are released.

Bot: ${BOT}
Pricing: ${PRICING}
Login: ${LOGIN}

Reply or ${SUPPORT_EMAIL}.

${signOff()}`,
  },
  {
    id: "tradelocker-bot-short",
    label: "TradeLocker bot requesters (short)",
    description: "Short bot reply.",
    defaultAudience: "custom",
    subject: "TradeLocker bot — $199 per month",
    body: `Thanks for the bot request.

Quicksilver Quant Protocol runs on TradeLocker. Full access is $199 per month.

Bot: ${BOT}
Pricing: ${PRICING}

${signOff()}`,
  },
  {
    id: "tradelocker-bot-followup",
    label: "TradeLocker bot follow-up (day 3–4)",
    description: "Follow-up.",
    defaultAudience: "custom",
    subject: "Following up on the bot request",
    body: `Following up.

Quicksilver Quant Protocol is the automated trading bot for TradeLocker. Full access is $199 per month.

${BOT}
${PRICING}

${signOff()}`,
  },
  {
    id: "premium-general",
    label: "Access overview",
    description: "Single $199 plan.",
    defaultAudience: "custom",
    subject: "Quicksilver Quant Protocol — $199 per month",
    body: `Hi,

Quicksilver Quant Protocol is an automated trading bot for TradeLocker.

Full access is $199 per month. That includes this bot and future bots as they are released.

${PRICING}
${BOT}

${signOff()}`,
  },
  {
    id: "welcome-premium",
    label: "Welcome — Premium access confirmed",
    description: "After access grant.",
    defaultAudience: "custom",
    subject: "Your TradeLocker bot access is on",
    body: `Hi,

Access is live.

Open the bot from your dashboard after you log in: ${LOGIN}
Public page: ${BOT}

${signOff()}`,
  },
  {
    id: "bot-desktop-reminder",
    label: "Bot — desktop app required",
    description: "Desktop only.",
    defaultAudience: "custom",
    subject: "Quant Protocol needs TradeLocker Desktop",
    body: `Hi,

The bot will not run on TradeLocker Web. Desktop only. Any TradeLocker account.

${signOff()}`,
  },
  {
    id: "support-received",
    label: "Support — we got your message",
    description: "Ack.",
    defaultAudience: "custom",
    subject: "Got it — we'll reply",
    body: `Hi,

Got your message. Reply on this thread with the account email or a screenshot if you have more.

${signOff()}`,
  },
  {
    id: "billing-help",
    label: "Billing — how to manage subscription",
    description: "Whop billing.",
    defaultAudience: "custom",
    subject: "Billing — Whop",
    body: `Hi,

Quant Protocol is $199 every 30 days on Whop, or $1,499 for 12 months as one payment with no auto-renewal. 1-on-1 Trading Mentorship is $179 once for two private sessions. Quant Protocol + Setup & Guidance Session is $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days. Manage the purchase in Whop, or reply with the email on the account.

${PRICING}

${signOff()}`,
  },
  {
    id: "access-login-help",
    label: "Access — login / password help",
    description: "Login.",
    defaultAudience: "custom",
    subject: "Login help",
    body: `Hi,

${LOGIN} with the email you registered.

Need a reset? Reply with that email.

${signOff()}`,
  },
];

export function getBulkEmailTemplate(id: string): BulkEmailTemplate | undefined {
  return BULK_EMAIL_TEMPLATES.find((t) => t.id === id);
}

export const QUANT_PROTOCOL_LANDING_PATH = "/tradelocker-trading-bot";
