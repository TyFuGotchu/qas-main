import { X_TRIPWIRE_URL } from "@/config/site";
import { FOUNDER, FOUNDER_SAME_AS } from "@/lib/founder-social";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://quicksilveralgo.com";

/** Studio mark used where a schema image is required. */
export const PRODUCT_IMAGE_URL = `${SITE_URL}/icon.png`;

export const ORGANIZATION_SAME_AS = [...FOUNDER_SAME_AS, X_TRIPWIRE_URL];
const PUBLISHER = {
  "@type": "Organization" as const,
  name: "Quicksilver",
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

/** Retired product schema. Callers should use valid8AppJsonLd or tripwireAppJsonLd. */
export function quantProtocolSoftwareJsonLd() {
  return valid8AppJsonLd();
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
      name: "Quicksilver",
      url: SITE_URL,
    },
  };
}

export function academyCourseJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Quicksilver Academy",
    description:
      "Notes on building on Base: ERC-8004 agents, x402, Valid8 health scores and Tripwire scans.",
    url: `${SITE_URL}/academy`,
    provider: PUBLISHER,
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
    name: params?.name ?? "Quicksilver",
    description:
      params?.description ??
      "Quicksilver builds open onchain infrastructure on Base: Valid8 agent health scores, Tripwire token scanning and the $VLD8 token.",
    url: SITE_URL,
    inLanguage: "en-US",
    publisher: PUBLISHER,
  };
}

export function valid8AppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Valid8",
    applicationCategory: "DeveloperApplication",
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

export function tripwireAppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Tripwire",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/tripwire`,
    description: "Tripwire is an onchain token scanner on Base.",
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
    name: "Quicksilver",
    alternateName: ["Quicksilver Algo", "QuicksilverAlgo"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon.png`,
      width: 512,
      height: 512,
    },
    description:
      "Quicksilver is an independent software studio building open onchain tools on Base, including Valid8 agent health scores and Tripwire token scanning.",
    email: "supportteam@quicksilveralgo.com",
    foundingDate: "2024",
    areaServed: "Worldwide",
    knowsAbout: ["Base", "ERC-8004", "x402", "Valid8", "Tripwire", "onchain agents"],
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
    name: "Quicksilver resources",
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