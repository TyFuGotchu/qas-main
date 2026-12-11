import { FOUNDER, FOUNDER_SAME_AS } from "@/lib/founder-social";
import { WHOP_STORE_URL } from "@/lib/whop";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://quicksilveralgo.com";

/** Static product image in /public. Pages that already set og:image keep that image. */
export const PRODUCT_IMAGE_URL = `${SITE_URL}/quant-protocol.png`;

/**
 * /refund does not state a day count, an unlimited window, or a ban on refunds.
 * It says this site cannot refund a card, and Whop checkout terms govern requests.
 */
export const MERCHANT_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy" as const,
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnUnspecified",
  merchantReturnLink: `${SITE_URL}/refund`,
};

/**
 * Organization sameAs.
 * TODO(owner): add the TradeLocker marketplace listing URL when you send it.
 * Do not guess a listing URL.
 */
export const ORGANIZATION_SAME_AS = [...FOUNDER_SAME_AS, WHOP_STORE_URL];
const PUBLISHER = {
  "@type": "Organization" as const,
  name: "Quicksilver Algo Systems",
  url: SITE_URL,
};

export const AUTHORITY_AUTHOR = {
  "@type": "Person" as const,
  name: FOUNDER.displayName,
  alternateName: FOUNDER.handle,
  jobTitle: FOUNDER.role,
  url: FOUNDER_SAME_AS[0],
  sameAs: FOUNDER_SAME_AS,
  worksFor: PUBLISHER,
};

export function articleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  dateModified: string;
}) {
  const url = `${SITE_URL}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url,
    datePublished: params.dateModified,
    dateModified: params.dateModified,
    author: PUBLISHER,
    publisher: {
      ...PUBLISHER,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
    },
    mainEntityOfPage: url,
  };
}

export function quantProtocolSoftwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Quicksilver Quant Protocol",
    applicationCategory: "FinanceApplication",
    operatingSystem: "TradeLocker",
    description:
      "Quant Protocol is an automated trading bot for TradeLocker. $199 every 30 days, or $1,499 for 12 months as one payment with no auto-renewal.",
    url: `${SITE_URL}/tradelocker-trading-bot`,
    image: PRODUCT_IMAGE_URL,
    offers: [
      {
        "@type": "Offer",
        name: "Quant Protocol monthly",
        price: "199.00",
        priceCurrency: "USD",
        url: WHOP_STORE_URL,
        availability: "https://schema.org/InStock",
        description: "$199 every 30 days on Whop",
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      },
      {
        "@type": "Offer",
        name: "Quant Protocol 12 months",
        price: "1499.00",
        priceCurrency: "USD",
        url: WHOP_STORE_URL,
        availability: "https://schema.org/InStock",
        description: "$1,499 for 12 months, one payment, no auto-renewal",
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      },
    ],
  };
}

export function webPageJsonLd(params: {
  title: string;
  description: string;
  path: string;
  dateModified: string;
  type?: "WebPage" | "CollectionPage";
}) {
  return {
    "@context": "https://schema.org",
    "@type": params.type ?? "WebPage",
    name: params.title,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    dateModified: params.dateModified,
    isPartOf: {
      "@type": "WebSite",
      name: "Quicksilver Algo Systems",
      url: SITE_URL,
    },
  };
}

export function academyCourseJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "Quicksilver Academy",
    description:
      "Quicksilver Academy is the course inside the Whop community, covering TradeLocker bot setup, session trading, and risk rules. Education only. Not financial advice.",
    url: `${SITE_URL}/academy`,
    provider: {
      "@type": "Organization",
      name: "Quicksilver Algo Systems",
      url: SITE_URL,
      sameAs: WHOP_STORE_URL,
    },
  };
}

function plainText(value: string) {
  return value.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: plainText(faq.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: plainText(faq.answer),
      },
    })),
  };
}

export function landingPageJsonLd(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  pathPrefix?: string;
}) {
  const base = params.pathPrefix ?? "/solutions";
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: params.title,
    description: params.description,
    url: `${SITE_URL}${base}/${params.slug}`,
    datePublished: params.publishedAt,
    dateModified: params.publishedAt,
    publisher: PUBLISHER,
    isPartOf: {
      "@type": "WebSite",
      name: "Quicksilver Algo System",
      url: SITE_URL,
    },
  };
}

export function promoOfferJsonLd(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  fullPrice: string;
  discountedPrice?: string;
  promoCode?: string;
}) {
  const price = (params.discountedPrice ?? params.fullPrice).replace(
    /[^0-9.]/g,
    ""
  );
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: params.title,
    description: params.description,
    url: `${SITE_URL}/offers/${params.slug}`,
    price,
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    validFrom: params.publishedAt,
    seller: PUBLISHER,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: "USD",
      referenceQuantity: {
        "@type": "QuantitativeValue",
        value: 1,
        unitCode: "MON",
      },
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "regularPrice",
        value: params.fullPrice,
      },
    ],
  };
}

export function authorityArticleJsonLd(params: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  pathPrefix: string;
  articleSection?: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url: `${SITE_URL}${params.pathPrefix}/${params.slug}`,
    datePublished: params.publishedAt,
    dateModified: params.dateModified ?? params.publishedAt,
    author: AUTHORITY_AUTHOR,
    publisher: {
      ...PUBLISHER,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
    },
    mainEntityOfPage: `${SITE_URL}${params.pathPrefix}/${params.slug}`,
    articleSection: params.articleSection ?? "Prop Firm Trading",
  };
}

export function howToJsonLd(params: {
  name: string;
  description: string;
  path: string;
  steps: { name: string; text: string }[];
  totalTime?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    totalTime: params.totalTime ?? "P7D",
    step: params.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function softwareApplicationJsonLd(params: {
  name: string;
  description: string;
  slug: string;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: params.name,
    description: params.description,
    url: `${SITE_URL}/tools/${params.slug}`,
    applicationCategory: params.category,
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free preview; full access with Quicksilver Premium",
    },
    author: AUTHORITY_AUTHOR,
    publisher: PUBLISHER,
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL.replace(/\/$/, "") : `${SITE_URL.replace(/\/$/, "")}${item.path.replace(/\/+$/, "")}`,
    })),
  };
}

export function subscriptionProductJsonLd(params: {
  name: string;
  description: string;
  path: string;
  price: number;
  priceCurrency?: string;
  billingPeriod?: "MON" | "YEAR";
  checkoutUrl: string;
  category: string;
  datePublished?: string;
}) {
  const pageUrl = `${SITE_URL}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: params.name,
    description: params.description,
    url: pageUrl,
    applicationCategory: params.category,
    operatingSystem: "Web",
    browserRequirements: "Requires JavaScript. Modern browser.",
    datePublished: params.datePublished,
    author: AUTHORITY_AUTHOR,
    publisher: PUBLISHER,
    offers: {
      "@type": "Offer",
      url: params.checkoutUrl,
      price: params.price.toFixed(2),
      priceCurrency: params.priceCurrency ?? "USD",
      availability: "https://schema.org/InStock",
      priceValidUntil: "2027-12-31",
      seller: PUBLISHER,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: params.price.toFixed(2),
        priceCurrency: params.priceCurrency ?? "USD",
        billingDuration: 1,
        unitCode: params.billingPeriod ?? "MON",
      },
    },
    isPartOf: {
      "@type": "WebSite",
      name: "Quicksilver Algo System",
      url: SITE_URL,
    },
  };
}

export function productWebPageJsonLd(params: {
  name: string;
  description: string;
  path: string;
  datePublished?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    datePublished: params.datePublished,
    dateModified: params.datePublished,
    publisher: PUBLISHER,
    isPartOf: {
      "@type": "WebSite",
      name: "Quicksilver Algo System",
      url: SITE_URL,
    },
    about: {
      "@type": "Thing",
      name: params.name,
      description: params.description,
    },
  };
}

export function websiteJsonLd(params?: {
  name?: string;
  description?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: params?.name ?? "Quicksilver Algo Systems",
    description:
      params?.description ??
      "Onchain AI tools and trading algos on Base, including Valid8 health scores for ERC-8004 agents.",
    url: SITE_URL,
    inLanguage: "en-US",
    publisher: PUBLISHER,
  };
}

export function valid8AppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Valid8",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/valid8`,
    description:
      "Valid8 scores ERC-8004 AI agents on Base with public health scores, badges, an API, and MCP.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Public reads and badges are free.",
    },
    provider: PUBLISHER,
  };
}

export function agentsDatasetJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Valid8 ERC-8004 agent index",
    description: "Searchable index of ERC-8004 agents on Base with Valid8 health scores, status, and uptime.",
    url: `${SITE_URL}/valid8/agents`,
    keywords: ["ERC-8004", "Base", "AI agents", "Valid8"],
    creator: PUBLISHER,
    license: `${SITE_URL}/legal`,
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Quicksilver Algo Systems",
    alternateName: ["Quicksilver Algo", "QuicksilverAlgo"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon.png`,
      width: 512,
      height: 512,
    },
    description:
      "Quicksilver Algo Systems builds onchain AI tools and trading algos on Base, including Valid8 and trading bots. Educational software. High risk. No guarantees of profit. Quicksilver is not a broker or prop firm.",
    email: "supportteam@quicksilveralgo.com",
    foundingDate: "2024",
    areaServed: "Worldwide",
    knowsAbout: [
      "TradeLocker bot",
      "TradeLocker automated trading",
      "TradeLocker algo",
      "Quicksilver Quant Protocol",
      "automated bot TradeLocker",
    ],
    sameAs: ORGANIZATION_SAME_AS,
    founder: {
      "@type": "Person",
      name: FOUNDER.displayName,
      alternateName: FOUNDER.handle,
      jobTitle: FOUNDER.role,
      sameAs: FOUNDER_SAME_AS,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "supportteam@quicksilveralgo.com",
      url: `${SITE_URL}/support`,
      availableLanguage: "English",
    },
  };
}

/** ItemList of core money pages — helps crawlers prioritize authority URLs. */
export function moneyPageItemListJsonLd(
  pages: { name: string; path: string; description?: string }[]
) {
  const base = SITE_URL.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Quicksilver Algo core resources",
    itemListElement: pages.map((page, index) => {
      const path = page.path === "/" ? "" : page.path.startsWith("/") ? page.path : `/${page.path}`;
      return {
        "@type": "ListItem",
        position: index + 1,
        name: page.name,
        url: `${base}${path || ""}`,
        description: page.description,
      };
    }),
  };
}

export function serializeJsonLd(data: object | object[]) {
  return JSON.stringify(data);
}