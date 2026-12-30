"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import EnquiryForm from "@/components/design/EnquiryForm";

export default function ContactForm({ tours, whatsapp }: { tours: { slug: string; name: string }[]; whatsapp: string }) {
  const [sent, setSent] = useState("");
  if (sent)
    return (
      <div role="status" className="grid min-h-[26rem] place-content-center text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#EF7F1A]">
          <Check className="size-8" />
        </span>
        <h2 className="mt-6 text-3xl font-bold">{`Thanks, ${sent}`}</h2>
        <p className="mx-auto mt-3 max-w-sm text-[#1C2226]/75">Your enquiry has reached the Royal Bikers team. We will reply by email, or on WhatsApp if you added your number.</p>
        <button type="button" onClick={() => setSent("")} className="mx-auto mt-8 rounded-full border border-[#1C2226]/25 px-6 py-3 font-semibold hover:border-[#1C2226]">
          Send another message
        </button>
      </div>
    );
  return (
    <>
      <h2 className="mb-6 text-2xl font-bold sm:text-3xl">Send us a message</h2>
      <EnquiryForm look="trail" about={{}} tours={tours} whatsapp={whatsapp} onSent={setSent} />
    </>
  );
}

/** So nobody rings the office in the middle of its night. */
export function LocalTime({ zone }: { zone: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const show = () => setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone }));
    show();
    const t = setInterval(show, 15_000);
    return () => clearInterval(t);
  }, [zone]);
  return (
    <p className={`text-[#1C2226]/75 ${time ? "" : "invisible"}`}>
      <span>Local time</span> <span translate="no" className="font-bold tabular-nums text-[#1C2226]">{time || "00:00"}</span>
    </p>
  );
}
