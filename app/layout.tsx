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

export const viewport: Viewport = {
  themeColor: "#04091E",
};

export const metadata: Metadata = {
  title: "CoinPool X — Predict · Play · Win",
  description:
    "CoinPool X is a crypto prediction game on the BSC Network.",

  keywords: [
    "CoinPool X",
    "crypto prediction",
    "BTC game",
    "BSC network",
  ],

  authors: [{ name: "CoinPool X" }],

  icons: {
    icon: "/logo3.png",
    apple: "/logo3.png",
  },

  openGraph: {
    title: "CoinPool X — Predict · Play · Win",
    description:
      "Join thousands of players predicting BTC price movements.",

    images: [
      {
        url: "/logo3.png",
      },
    ],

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
      suppressHydrationWarning
    >
      <body  style={{
            backgroundColor: "#000",
            color: "#fff",
            minHeight: "100vh",
          }}>
        {children}
      </body>
    </html>
  );
}