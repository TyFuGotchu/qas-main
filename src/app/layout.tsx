import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { getSession } from "@/lib/auth";
import { SessionProvider } from "@/providers/SessionProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "https://quicksilveralgo.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TradeLocker Bot | Quicksilver Quant Protocol Automated Trading",
    template: "%s | Quicksilver Algo",
  },
  description:
    "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. Quant Protocol is $199/month or $1,499 for 12 months. Buy on Whop.",
  applicationName: "Quicksilver Algo Systems",
  authors: [{ name: "Quicksilver Algo Systems", url: siteUrl }],
  creator: "Quicksilver Algo Systems",
  publisher: "Quicksilver Algo Systems",
  category: "Finance",
  keywords: [
    "TradeLocker bot",
    "TradeLocker automated trading",
    "TradeLocker algo",
    "Quicksilver Quant Protocol",
    "automated bot TradeLocker",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Quicksilver Algo Systems",
    title: "TradeLocker Bot | Quicksilver Quant Protocol Automated Trading",
    description:
      "Quicksilver Quant Protocol is an automated trading bot for TradeLocker. $199/month or $1,499 for 12 months on Whop.",
    images: [
      {
        url: "/og?v=default",
        width: 1200,
        height: 630,
        alt: "Quicksilver Quant Protocol automated trading bot for TradeLocker",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TradeLocker Bot | Quicksilver Quant Protocol",
    description:
      "Automated trading bot for TradeLocker. Quant Protocol is $199/month on Whop.",
    images: ["/og?v=default"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: {
    // Set GOOGLE_SITE_VERIFICATION in env when you have a GSC meta token
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : {}),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#06070a",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSession();

  return (
    <html lang="en" className="dark">
      <head>
        <GoogleAnalytics />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} overflow-x-hidden bg-transparent text-slate-300 antialiased`}
      >
        <SessionProvider initialUser={user}>{children}</SessionProvider>
      </body>
    </html>
  );
}