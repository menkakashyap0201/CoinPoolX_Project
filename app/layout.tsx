import type { Metadata, Viewport } from "next";
import { Orbitron, Rajdhani } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// ✅ themeColor yahan aata hai ab
export const viewport: Viewport = {
  themeColor: "#04091E",
};

export const metadata: Metadata = {
  title: "CoinPool X — Predict · Play · Win",
  description:
    "CoinPool X is a crypto prediction game on the BSC Network. Predict BTC price movements, join prize pools, and win big. Where strategy meets opportunity.",
  keywords: [
    "CoinPool X",
    "crypto prediction",
    "BTC game",
    "BSC network",
    "prize pool",
    "predict and win",
  ],
  authors: [{ name: "CoinPool X" }],
  // ❌ themeColor yahan se hata diya
  icons: {
    icon: "/logo3.png",
    apple: "/logo3.png",
  },
  openGraph: {
    title: "CoinPool X — Predict · Play · Win",
    description:
      "Join thousands of players predicting BTC price on the BSC Network. Win from prize pools up to $84K+.",
    images: [{ url: "/logo3.png" }],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${rajdhani.variable} h-full`}
    >
      <head>
        <link rel="icon" href="/logo3.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo3.png" />
        <meta name="theme-color" content="#04091E" />
        <meta name="msapplication-TileColor" content="#04091E" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="CoinPool X" />
      </head>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}