"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { findTracking } from "@/lib/account/actions";

const box = "mt-1.5 w-full rounded-xl border border-[#1C2226]/25 bg-white px-4 py-3 outline-none transition focus:border-[#EF7F1A] focus:ring-2 focus:ring-[#EF7F1A]/30";

export default function FindForm() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <form
      className="rounded-[1.75rem] bg-white p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        start(async () => {
          setError("");
          const r = await findTracking(number, email).catch(() => ({ ok: false as const, error: "We couldn't reach the server. Check your connection and try again." }));
          if (!r.ok) return setError(r.error);
          router.push(r.href);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="t-ref" className="font-bold">Booking number</label>
          <input id="t-ref" required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="RB-ABC234" autoComplete="off" maxLength={12} className={`${box} uppercase placeholder:normal-case`} />
        </div>
        <div>
          <label htmlFor="t-email" className="font-bold">Email</label>
          <input id="t-email" required type="email" autoComplete="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} className={box} />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 font-medium text-[#B42318]">{error}</p>}
      <button disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#EF7F1A] px-6 py-3.5 text-lg font-bold transition hover:bg-[#F4B223] disabled:opacity-60">
        {busy && <Loader2 className="size-5 animate-spin" />} <span>Open the live map</span>
      </button>
    </form>
  );
}
