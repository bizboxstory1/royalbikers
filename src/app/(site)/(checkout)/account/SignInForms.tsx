"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { checkCode, findBooking, sendCode } from "@/lib/account/actions";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const box = "mt-1.5 w-full rounded-xl border border-[#1C2226]/25 bg-white px-4 py-3 outline-none transition focus:border-[#EF7F1A] focus:ring-2 focus:ring-[#EF7F1A]/30";
const main = "flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-lg font-bold transition disabled:opacity-60";
const quiet = "font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4";
const OFFLINE = "We couldn't reach the server. Check your connection and try again.";

export default function SignInForms({ byEmail }: { byEmail: boolean }) {
  return (
    <div className={`grid grid-cols-1 items-start gap-5 lg:gap-8 ${byEmail ? "lg:grid-cols-2" : "max-w-2xl"}`}>
      {byEmail && <ByCode />}
      <ByNumber />
    </div>
  );
}

function ByCode() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  const send = () =>
    start(async () => {
      setError("");
      const r = await sendCode(email).catch(() => ({ ok: false as const, error: OFFLINE }));
      if (!r.ok) return setError(r.error);
      setCode("");
      setSent(true);
    });
  const enter = () =>
    start(async () => {
      setError("");
      const r = await checkCode(email, code).catch(() => ({ ok: false as const, error: OFFLINE }));
      if (!r.ok) return setError(r.error);
      router.refresh();
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        if (sent) enter();
        else send();
      }}
      className="rounded-[1.75rem] bg-white p-5 sm:p-7"
    >
      <h2 className={`${display} text-3xl sm:text-4xl`}>Sign in with your email</h2>
      <p className="mt-2">{sent ? "We have sent you a code with 6 digits. It works for 15 minutes." : "No password needed. We send you a code, and you see all your bookings in one place."}</p>
      {sent ? (
        <div className="mt-5">
          <label htmlFor="a-code" className="font-bold">Code from the email</label>
          <input key="code" id="a-code" autoFocus required inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} className={`${box} text-2xl font-bold tracking-[0.3em] tabular-nums`} />
          <p className="mt-2 break-words text-[#1C2226]/75" translate="no">{email}</p>
        </div>
      ) : (
        <div className="mt-5">
          <label htmlFor="a-email" className="font-bold">Email</label>
          <input key="email" id="a-email" required type="email" autoComplete="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} className={box} />
        </div>
      )}
      {error && <p role="alert" className="mt-3 font-medium text-[#B42318]">{error}</p>}
      <button disabled={busy} className={`${main} mt-5 bg-[#EF7F1A] hover:bg-[#F4B223]`}>
        {busy && <Loader2 className="size-5 animate-spin" />} {sent ? "Sign in" : "Send me a code"}
      </button>
      {sent && (
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
          <button type="button" disabled={busy} onClick={send} className={quiet}>Send a new code</button>
          <button type="button" disabled={busy} onClick={() => { setSent(false); setError(""); }} className={quiet}>Use another email</button>
        </div>
      )}
    </form>
  );
}

function ByNumber() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        start(async () => {
          setError("");
          const r = await findBooking(number, email).catch(() => ({ ok: false as const, error: OFFLINE }));
          if (!r.ok) return setError(r.error);
          router.push(r.href);
        });
      }}
      className="rounded-[1.75rem] bg-white p-5 sm:p-7"
    >
      <h2 className={`${display} text-3xl sm:text-4xl`}>Open one booking</h2>
      <p className="mt-2">Booked as a guest? Your booking number and email are enough.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="n-ref" className="font-bold">Booking number</label>
          <input id="n-ref" required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="RB-ABC234" autoComplete="off" maxLength={12} className={`${box} uppercase placeholder:normal-case`} />
        </div>
        <div>
          <label htmlFor="n-email" className="font-bold">Email</label>
          <input id="n-email" required type="email" autoComplete="email" maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} className={box} />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 font-medium text-[#B42318]">{error}</p>}
      <button disabled={busy} className={`${main} mt-5 bg-[#1C2226] text-white hover:bg-black`}>
        {busy && <Loader2 className="size-5 animate-spin" />} Open my booking
      </button>
    </form>
  );
}
