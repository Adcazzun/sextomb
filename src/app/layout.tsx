import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://sextomb.vercel.app"),
  title: "Sex Tomb | Independent DeFi Protocol",
  description: "Sex Tomb is an independent DeFi protocol in development on Robinhood Chain. Three tokens, one algorithmic target. No live deposits, no guaranteed peg. Very high risk.",
  openGraph: {
    title: "Sex Tomb · Before the peg, the proof",
    description: "An independent DeFi protocol in development. No live deposits. The SEX/ETH target is not guaranteed.",
    type: "website",
    siteName: "Sex Tomb",
    images: [{ url: "/api/art/sex-tomb-x.png", width: 1600, height: 900, alt: "Sex Tomb cinematic pre-launch card" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sex Tomb · Before the peg, the proof",
    description: "Independent DeFi protocol in development. No live deposits. Very high risk.",
    images: ["/api/art/sex-tomb-x.png"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/api/favicon", type: "image/x-icon", sizes: "32x32" },
    ],
    shortcut: "/api/favicon",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="antialiased">{children}</body></html>;
}
