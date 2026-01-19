import type { Metadata } from "next";
import { Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { Providers } from "@/providers";

const sourceCode = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Siphon Protocol - Privacy-Preserving DeFi on Solana",
  description: "Execute DeFi strategies privately on Solana. Deposit, withdraw, and trade with full privacy via Privacy Cash ZK pool. MEV-protected, compliant, and encrypted.",
  keywords: ["DeFi", "Solana", "privacy", "Privacy Cash", "ZK", "MEV protection", "encrypted trading", "cryptocurrency"],
  authors: [{ name: "Siphon Protocol" }],
  openGraph: {
    title: "Siphon Protocol - Privacy-Preserving DeFi on Solana",
    description: "Execute DeFi strategies privately on Solana with Privacy Cash ZK pool. Your trades remain invisible to MEV bots.",
    type: "website",
    siteName: "Siphon Protocol",
  },
  twitter: {
    card: "summary_large_image",
    title: "Siphon Protocol - Privacy-Preserving DeFi on Solana",
    description: "Execute DeFi strategies privately on Solana with Privacy Cash ZK pool.",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sourceCode.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
