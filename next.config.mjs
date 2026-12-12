/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https: wss:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig = {
  experimental: {
    instrumentationHook: true,
    serverComponentsExternalPackages: ["pg"],
  },
  async redirects() {
    const prop = "/";
    const moved = (source, destination) => ({
      source,
      destination,
      statusCode: 301,
    });
    const home = "/";
    const prefixes = [
      "/pricing",
      "/mentorship",
      "/custom-bots",
      "/bot",
      "/tradelocker-trading-bot",
      "/quant-protocol",
      "/prop-firm-trading",
      "/prop-firms",
      "/strategies",
      "/markets",
      "/dashboard",
      "/onboarding",
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/refund",
      "/affiliates",
    ];
    const hubs = [
      ["/academy/:path+", "/academy"],
      ["/briefs/:path+", "/briefs"],
      ["/glossary/:path+", "/glossary"],
      ["/faq/:path+", "/faq"],
      ["/about/:path+", "/about"],
    ];
    const canonicalHost = {
      type: "host",
      value: "www.quicksilveralgo.com",
    };
    return [
      {
        source: "/:path+",
        has: [canonicalHost],
        destination: "https://quicksilveralgo.com/:path+",
        statusCode: 301,
      },
      {
        source: "/",
        has: [canonicalHost],
        destination: "https://quicksilveralgo.com",
        statusCode: 301,
      },
      ...prefixes.flatMap((source) => [moved(source, home), moved(`${source}/:path+`, home)]),
      ...hubs.map(([source, destination]) => moved(source, destination)),
      moved("/prop-firm", prop),
      moved("/prop-firm/:path*", prop),
      moved("/launch", prop),
      moved("/launch/:path*", prop),
      moved("/challenge-kit", prop),
      moved("/challenge-kit/:path*", prop),
      moved("/guides/pillar/ultimate-7-day-prop-firm-playbook", prop),
      moved("/guides/pillar/mathematical-prop-firm-model", prop),
      moved("/guides/prop-firm-one-week", prop),
      moved("/valid8/agents/1230264", "/valid8/agents/1230263"),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/webhooks/tradingview",
        destination: "/api/webhooks/tradingview",
      },
      { source: "/badge/:id.svg", destination: "/api/badge/:id" },
      { source: "/badge/:id.json", destination: "/api/badge/:id/json" },
      { source: "/evidence/:hash.json", destination: "/evidence/:hash" },
      { source: "/feed/agents/:id.atom", destination: "/feed/agents/:id" },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;