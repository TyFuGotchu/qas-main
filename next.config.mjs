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
];

const nextConfig = {
  experimental: {
    instrumentationHook: true,
  },
  async redirects() {
    const bot = "/tradelocker-trading-bot";
    const prop = "/prop-firm-trading";
    const moved = (source, destination) => ({
      source,
      destination,
      statusCode: 301,
    });
    return [
      moved("/bot", bot),
      moved("/bot/:path*", bot),
      moved("/quant-protocol", bot),
      moved("/quant-protocol/:path*", bot),
      moved("/prop-firm", prop),
      moved("/prop-firm/:path*", prop),
      moved("/launch", prop),
      moved("/launch/:path*", prop),
      moved("/challenge-kit", prop),
      moved("/challenge-kit/:path*", prop),
      moved("/guides/pillar/ultimate-7-day-prop-firm-playbook", prop),
      moved("/guides/pillar/mathematical-prop-firm-model", prop),
      moved("/guides/prop-firm-one-week", prop),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/webhooks/tradingview",
        destination: "/api/webhooks/tradingview",
      },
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