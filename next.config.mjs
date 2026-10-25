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
    return [
      { source: "/quant-protocol", destination: "/bot", permanent: true },
      { source: "/quant-protocol/:path*", destination: "/bot", permanent: true },
      { source: "/faq", destination: "/legal", permanent: true },
      { source: "/faq/:path*", destination: "/legal", permanent: true },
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