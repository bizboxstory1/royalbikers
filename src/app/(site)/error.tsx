"use client";

import { useEffect } from "react";

/** Shown when a page fails to load. The header and footer stay in place. */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <section className="min-h-screen bg-[#1C2226] text-white">
      <div className="mx-auto w-full max-w-[90rem] px-4 pb-16 pt-40 sm:px-8">
        <h1 className="text-[clamp(2.9rem,7vw,6rem)] font-extrabold italic leading-[0.88] tracking-[-0.01em] [font-stretch:62%]">This page didn&apos;t load</h1>
        <p className="mt-4 max-w-xl text-lg text-white/80">Check your connection and try again. If it keeps happening, message us on WhatsApp.</p>
        <button type="button" onClick={reset} className="mt-7 rounded-full bg-[#EF7F1A] px-6 py-3.5 font-bold text-[#1C2226] hover:bg-[#F4B223]">Try again</button>
      </div>
    </section>
  );
}
