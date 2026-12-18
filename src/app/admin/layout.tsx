import type { Metadata } from "next";
import { Saira } from "next/font/google";

export const metadata: Metadata = {
  title: { default: "Admin | Royal Bikers", template: "%s | Royal Bikers admin" },
  robots: { index: false, follow: false },
};

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--font-saira" });

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className={`${saira.variable} min-h-screen bg-[#F3F4F2] text-[#1C2226]`}>{children}</div>;
}
