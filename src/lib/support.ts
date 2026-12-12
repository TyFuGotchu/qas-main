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
  loginUrl: "https://quicksilveralgo.com/",
  oneOnOne: "Email only. Quicksilver does not book paid sessions from this site",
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

export const FAQ_CATEGORIES = ["Studio", "Valid8", "Tripwire"] as const;

export const SITE_FAQS: FaqItem[] = [
  {
    id: "what-is-quicksilver",
    category: "Studio",
    question: "What is Quicksilver?",
    answer:
      "Quicksilver is an independent dev studio building onchain tools on Base: Valid8 agent health scores, Tripwire token scanning, and the $VLD8 token.",
  },
  {
    id: "where-it-runs",
    category: "Valid8",
    question: "What does Valid8 score?",
    answer:
      "Valid8 scores public ERC-8004 agent endpoints on Base. A score is an automated health check. It is not an audit or an endorsement.",
  },
  {
    id: "tripwire",
    category: "Tripwire",
    question: "What does Tripwire scan?",
    answer:
      "Tripwire scans token contracts on Base. A scan is a filter. It is not a price and not a recommendation.",
  },
  {
    id: "contact-support",
    category: "Studio",
    question: "How do I contact support?",
    answer: `Email ${SUPPORT_EMAIL}. Official support is email only.`,
  },
];

export function getFaqsByCategory(category: string): FaqItem[] {
  return SITE_FAQS.filter((faq) => faq.category === category);
}

export const SUPPORT_TOPICS = [
  {
    title: "Valid8",
    description: "Agent scores, the API, badges, and the leaderboard",
    subject: "Valid8",
  },
  {
    title: "Tripwire",
    description: "Token scans on Base",
    subject: "Tripwire",
  },
  {
    title: "$VLD8",
    description: "The Valid8 token on Base via Mint Club",
    subject: "VLD8",
  },
] as const;

export function buildSupportMailto(subject: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set("subject", `Quicksilver Support — ${subject}`);
  if (body) params.set("body", body);
  const query = params.toString();
  return query ? `${SUPPORT_MAILTO}?${query}` : SUPPORT_MAILTO;
}
