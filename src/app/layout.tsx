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
    default: "Quicksilver | TradeLocker Trading Bot",
    template: "%s | Quicksilver Algo",
  },
  description:
    "Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot. Monthly and 12-month plans are on Whop.",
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
    title: "Quicksilver | TradeLocker Trading Bot",
    description:
      "Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot. Monthly and 12-month plans are on Whop.",
    images: [
      {
        url: "/og?title=Quicksilver%20%7C%20TradeLocker%20Trading%20Bot",
        width: 1200,
        height: 630,
        alt: "Quicksilver | TradeLocker Trading Bot",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quicksilver | TradeLocker Trading Bot",
    description:
      "Quicksilver Algo Systems builds Quant Protocol, a TradeLocker trading bot. Monthly and 12-month plans are on Whop.",
    images: ["/og?title=Quicksilver%20%7C%20TradeLocker%20Trading%20Bot"],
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