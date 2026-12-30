"use client";
/* The enquiry form: in the quick enquiry popup and on the contact page. */
import { useState, type FormEvent } from "react";
import { CalendarDays, Loader2, Send } from "lucide-react";
import { months } from "@/app/design/home/content";
import { sendEnquiry } from "@/lib/enquiries/actions";
import type { EnquiryField } from "@/lib/enquiries/schema";
import type { EnquiryAbout, FloatingLook } from "./Floating";
import { WhatsAppIcon } from "./WhatsAppIcon";

export const accents: Record<FloatingLook, { btn: string; ring: string }> = {
  trail: { btn: "bg-[#EF7F1A] text-[#1C2226]", ring: "focus:ring-[#EF7F1A]" },
  livery: { btn: "bg-[#7B1E2A] text-white", ring: "focus:ring-[#7B1E2A]" },
  survey: { btn: "bg-[#1E3B34] text-white", ring: "focus:ring-[#1E3B34]" },
  night: { btn: "bg-[#EF7F1A] text-black", ring: "focus:ring-[#EF7F1A]" },
};

/** `onSent` gets the visitor's first name. */
export default function EnquiryForm({ look, about, tours, whatsapp, onSent }: { look: FloatingLook; about: EnquiryAbout; tours: { slug: string; name: string }[]; whatsapp: string; onSent: (name: string) => void }) {
  const [riders, setRiders] = useState(about.riders ?? 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Partial<Record<EnquiryField, string>>>({});
  const [departure, setDeparture] = useState(about.departure ?? null);
  const a = accents[look];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "");
    const tour = get("tour");
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await sendEnquiry({
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        riders,
        tour,
        // the chosen date only counts while its own tour is still selected
        departure: departure && tour === about.tour ? departure.id : "",
        month: get("month"),
        message: get("message"),
        page: window.location.pathname.slice(0, 300),
        trap: get("rb_extra"),
      });
      if (res.ok) {
        onSent(get("name").trim().split(/\s+/)[0]);
        setRiders(1);
      } else {
        setError(res.error);
        setFields(res.fields ?? {});
        const first = Object.keys(res.fields ?? {})[0];
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      }
    } catch {
      setError("We couldn't send your enquiry. Check your connection and try again, or message us on WhatsApp.");
    } finally {
      setBusy(false);
    }
  };
  const problem = (k: EnquiryField) => (fields[k] ? <span id={`rb-err-${k}`} className="mt-1 block text-sm font-semibold text-[#B42318]">{fields[k]}</span> : null);
  const invalid = (k: EnquiryField) => (fields[k] ? { "aria-invalid": true, "aria-describedby": `rb-err-${k}` } : {});

  const field = `mt-1 w-full rounded-xl border border-[#1C2226]/15 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-transparent focus:ring-2 aria-invalid:border-[#B42318] ${a.ring}`;
  const label = "block text-sm font-semibold";

  return (
     <form onSubmit={submit} className="relative grid gap-x-4 gap-y-3 sm:grid-cols-2">
       <label>
         <span className={label}>Your name</span>
         <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} {...invalid("name")} />
         {problem("name")}
       </label>
       <label>
         <span className={label}>Email</span>
         <input name="email" type="email" required maxLength={160} autoComplete="email" className={field} {...invalid("email")} />
         {problem("email")}
       </label>
       <label>
         <span className={label}>
           WhatsApp or phone <span className="font-normal text-[#1C2226]/50">(optional)</span>
         </span>
         <input name="phone" type="tel" autoComplete="tel" placeholder="+44 or +91" maxLength={30} className={field} {...invalid("phone")} />
         {problem("phone")}
       </label>
       <div>
         <span className={label}>Riders</span>
         <div className="mt-1 flex items-center justify-between rounded-xl border border-[#1C2226]/15 bg-white">
           <button type="button" onClick={() => setRiders((r) => Math.max(1, r - 1))} aria-label="One rider less" className="size-[42px] text-xl">
             −
           </button>
           <output name="riders" className="w-10 text-center font-bold">
             {riders}
           </output>
           <button type="button" onClick={() => setRiders((r) => Math.min(20, r + 1))} aria-label="One rider more" className="size-[42px] text-xl">
             +
           </button>
         </div>
       </div>
       <label>
         <span className={label}>Tour</span>
         <select name="tour" className={field} defaultValue={about.tour ?? ""}>
           <option value="">Not sure yet</option>
           {tours.map((t) => (
             <option key={t.slug} value={t.slug}>
     {t.name}
             </option>
           ))}
           {about.tour && about.tour !== "custom" && !tours.some((t) => t.slug === about.tour) && <option value={about.tour}>{about.title ?? "This tour"}</option>}
           <option value="custom">A custom tour</option>
         </select>
       </label>
       {departure ? (
         <div>
           <span className={label}>When</span>
           <p className="mt-1 flex items-center gap-2 rounded-xl border border-[#1C2226]/15 bg-white py-1 pl-3 pr-1 text-sm font-semibold">
             <CalendarDays className="size-4 shrink-0 text-[#EF7F1A]" />
             <span className="min-w-0 flex-1">{departure.label}</span>
             <button type="button" onClick={() => setDeparture(null)} className="rounded-lg px-2 py-2 text-sm font-semibold text-[#1C2226]/65 hover:bg-[#1C2226]/5">
     Change
             </button>
           </p>
         </div>
       ) : (
         <label>
           <span className={label}>When</span>
           <select name="month" className={field} defaultValue="">
             <option value="">Flexible</option>
             {months.map((m) => (
     <option key={m.key} value={m.key}>
       {m.name}
     </option>
             ))}
           </select>
         </label>
       )}
       <label className="sm:col-span-2">
         <span className={label}>
           Anything we should know? <span className="font-normal text-[#1C2226]/50">(optional)</span>
         </span>
         <textarea name="message" defaultValue={about.message} rows={2} maxLength={3000} className={field} placeholder="Riding experience, pillion, rental or own bike..." />
       </label>
       {/* bots fill this in, people never see it */}
       <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
         <input name="rb_extra" tabIndex={-1} autoComplete="off" />
       </div>
       {error && (
         <p role="alert" className="rounded-xl bg-[#B42318]/10 px-4 py-3 text-sm font-semibold text-[#B42318] sm:col-span-2">
           {error}
         </p>
       )}
       <div className="mt-1 flex flex-wrap items-center gap-4 sm:col-span-2">
         <button type="submit" disabled={busy} className={`flex disabled:opacity-70 items-center gap-2 rounded-full px-7 py-3.5 font-bold transition hover:-translate-y-0.5 ${a.btn}`}>
           {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {busy ? "Sending" : "Send enquiry"}
         </button>
         <a href={whatsapp} className="flex items-center gap-2 font-semibold text-[#128C4A]">
           <WhatsAppIcon className="size-5" /> Or chat on WhatsApp
         </a>
       </div>
     </form>
  );
}
