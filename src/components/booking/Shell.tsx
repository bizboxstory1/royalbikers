/* eslint-disable @next/next/no-img-element */
import { Saira } from "next/font/google";
import { Suspense } from "react";
import SiteMenu from "@/components/design/SiteMenu";
import { WHATSAPP_URL } from "@/components/design/Floating";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
export const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
export const wrap = "mx-auto w-full max-w-[80rem] px-4 sm:px-8";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <div className="bg-[#1C2226] text-white">
        <header className={`${wrap} relative z-40 flex items-center justify-between gap-6 py-5`}>
          <a href="/design/home">
            <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          </a>
          <SiteMenu />
        </header>
      </div>
      <main className={`${wrap} min-h-[60svh] py-8 sm:py-12`}>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white/60" />}>{children}</Suspense>
      </main>
      {/* a short footer: nothing here should get in the way of paying */}
      <footer className="border-t border-[#1C2226]/15">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6`}>
          <p>Stuck, or have a question? We are happy to help.</p>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">
            Message us on WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}
