import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sex Tomb · Cinematic Seigniorage su Robinhood Chain",
  description:
    "Concept sperimentale Sex Tomb: $SEX punta a 0,001 ETH, $PUSSYSHARE, $DICKBOND, 5 pool genesis 10–100 ETH e referral a emissione fissa. NFT rinviati. Rischio molto alto, nessun deposito reale.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <body className="antialiased">{children}</body>
    </html>
  );
}
