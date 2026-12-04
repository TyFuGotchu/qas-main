import { MERCHANT_RETURN_POLICY, PRODUCT_IMAGE_URL } from "@/lib/seo/json-ld";
import { PRICE_META, PRICES, WHOP_LINKS } from "@/lib/whop";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://quicksilveralgo.com";

function offer(params: {
  name: string;
  price: number;
  url: string;
  description: string;
}) {
  return {
    "@type": "Offer",
    name: params.name,
    price: params.price.toFixed(2),
    priceCurrency: "USD",
    url: params.url,
    availability: "https://schema.org/InStock",
    description: params.description,
    hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
  };
}

/** Prices and buy URLs for structured data. Custom builds point at the inquiry form. */
export function catalogJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Quicksilver Quant Protocol",
    description: PRICE_META,
    url: `${SITE_URL}/tradelocker-trading-bot`,
    image: PRODUCT_IMAGE_URL,
    brand: {
      "@type": "Brand",
      name: "Quicksilver Algo",
    },
    offers: [
      offer({
        name: PRICES.quantMonthly.name,
        price: PRICES.quantMonthly.amount,
        url: WHOP_LINKS.quantMonthly,
        description: `${PRICES.quantMonthly.display} ${PRICES.quantMonthly.cadence}`,
      }),
      offer({
        name: PRICES.quantAnnual.name,
        price: PRICES.quantAnnual.amount,
        url: WHOP_LINKS.quantAnnual,
        description: `${PRICES.quantAnnual.display}, ${PRICES.quantAnnual.cadence}`,
      }),
      offer({
        name: PRICES.mentorship.name,
        price: PRICES.mentorship.amount,
        url: WHOP_LINKS.mentorship,
        description: `${PRICES.mentorship.display} ${PRICES.mentorship.cadence}`,
      }),
      offer({
        name: PRICES.bundle.name,
        price: PRICES.bundle.amount,
        url: WHOP_LINKS.bundle,
        description: `${PRICES.bundle.display} ${PRICES.bundle.cadence}`,
      }),
      offer({
        name: PRICES.customBot.name,
        price: PRICES.customBot.amount,
        url: `${SITE_URL}/custom-bots#inquiry`,
        description: "From $349. Inquiry form only. Not a checkout.",
      }),
      offer({
        name: PRICES.propFirmProtocol.name,
        price: 0,
        url: WHOP_LINKS.propFirmProtocol,
        description: "Free on Whop.",
      }),
    ],
  };
}
