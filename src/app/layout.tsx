import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sex Tomb · Independent Robinhood Chain Protocol Concept",
  description: "Independent high-risk protocol concept: SEX targets 0.001 ETH, PUSSYSHARE and DICKBOND. Genesis planning and risk documents only. No live deposits, audited deployment or guaranteed peg.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="antialiased">{children}</body></html>;
}
