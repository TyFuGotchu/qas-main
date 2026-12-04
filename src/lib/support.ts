/** Live inbox until support@ is connected in Google/Resend. */
export const CANONICAL_SUPPORT_EMAIL = "supportteam@quicksilveralgo.com";

const BLOCKED_SUPPORT_ALIASES = new Set(["support@quicksilveralgo.com"]);

function resolveSupportEmail(): string {
  const raw = process.env.SUPPORT_EMAIL?.trim();
  if (!raw || BLOCKED_SUPPORT_ALIASES.has(raw.toLowerCase())) {
    return CANONICAL_SUPPORT_EMAIL;
  }
  return raw;
}

/** Primary support mailbox (inbound + reply-to). */
export const SUPPORT_EMAIL = resolveSupportEmail();

export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`;

export const SUPPORT_HOURS = "Monday–Friday, 9:00 AM – 6:00 PM ET";

/** Public anti-impersonation policy. Do not add Discord/Telegram as official support. */
export const OFFICIAL_CONTACT_POLICY = {
  email: CANONICAL_SUPPORT_EMAIL,
  loginUrl: "https://quicksilveralgo.com/login",
  oneOnOne: "Google Meet only, scheduled by email after you are a client",
  never: [
    "Discord",
    "Telegram",
    "WhatsApp",
    "Instagram DMs",
    "random Google Meet links we did not email you",
  ],
} as const;

export const SUPPORT_RESPONSE_SLA = {
  free: "2–3 business days",
  premium: "1 business day",
};

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES = ["Bot", "Billing", "Account"] as const;

export const SITE_FAQS: FaqItem[] = [
  {
    id: "what-is-quicksilver",
    category: "Bot",
    question: "What is Quicksilver?",
    answer:
      "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. It is $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal. Purchases are on Whop.",
  },
  {
    id: "where-it-runs",
    category: "Bot",
    question: "Where does the bot run?",
    answer:
      "The bot is available on TradeLocker. Quicksilver is not a broker. You use your own TradeLocker account.",
  },
  {
    id: "price",
    category: "Billing",
    question: "How much does it cost?",
    answer:
      "Quant Protocol is $199 every 30 days, or $1,499 for 12 months (one payment, no auto-renewal). 1-on-1 Trading Mentorship is $179 one-time for two private 1-hour sessions. Quant Protocol + Setup & Guidance Session is $297 at checkout ($98 setup session plus your first $199 month), then $199 every 30 days. Custom bots start at $349 by inquiry. Prop Firm Protocol is free. Paid plans are on Whop.",
  },
  {
    id: "contact-support",
    category: "Account",
    question: "How do I contact support?",
    answer: `Email ${SUPPORT_EMAIL}. Official support is email only. Log in at https://quicksilveralgo.com/login.`,
  },
];

export function getFaqsByCategory(category: string): FaqItem[] {
  return SITE_FAQS.filter((faq) => faq.category === category);
}

export const SUPPORT_TOPICS = [
  {
    title: "Bot access",
    description: "Quicksilver Quant Protocol on TradeLocker",
    subject: "TradeLocker bot",
  },
  {
    title: "Billing",
    description: "Billing is handled on Whop, including the $199 monthly Quant Protocol plan",
    subject: "Billing",
  },
  {
    title: "Login",
    description: "Account access and password help",
    subject: "Account",
  },
] as const;

export function buildSupportMailto(subject: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set("subject", `Quicksilver Support — ${subject}`);
  if (body) params.set("body", body);
  const query = params.toString();
  return query ? `${SUPPORT_MAILTO}?${query}` : SUPPORT_MAILTO;
}
