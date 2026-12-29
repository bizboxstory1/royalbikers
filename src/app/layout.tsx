import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Locale from "@/components/locale/Locale";
import { getRates } from "@/lib/rates";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Royal Bikers | Guided Royal Enfield Motorcycle Tours",
  description: "Guided Royal Enfield motorcycle tours in India, Nepal and Bhutan.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const rates = await getRates();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><Locale rates={rates}>{children}</Locale></body>
    </html>
  );
}
