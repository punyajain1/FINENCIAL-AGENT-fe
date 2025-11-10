import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Financial Adviser",
  description: "AI-powered financial adviser for cryptocurrency and precious metals portfolio management",
  keywords: ["financial", "adviser", "AI", "cryptocurrency", "precious metals", "portfolio", "investment"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased bg-white text-black`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
