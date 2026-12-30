"use client";

import { useEffect } from "react";
import { display } from "../ui";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>This screen didn&apos;t load</h1>
      <p className="mt-2 text-lg text-[#1C2226]/70">The database may be out of reach for a moment. Check your connection and try again.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-xl bg-[#1C2226] px-5 py-3 font-bold text-white hover:bg-black">Try again</button>
    </div>
  );
}
