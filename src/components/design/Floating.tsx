"use client";
/* Floating WhatsApp + quick enquiry, styled differently for each home page option,
   and the quick enquiry popup form they open. */
import Image from "@/components/Image";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CalendarDays, Check, Loader2, Mail, Send, X } from "lucide-react";
import { homeTours, months } from "@/app/design/home/content";
import { sendEnquiry } from "@/lib/enquiries/actions";
import type { EnquiryField } from "@/lib/enquiries/schema";

/** The official WhatsApp glyph */
export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-hidden className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/** What the visitor was looking at when they opened the form. */
export type EnquiryAbout = { tour?: string; title?: string; departure?: { id: string; label: string }; riders?: number; message?: string };

/** Opens the enquiry form from anywhere on the page. */
export function openEnquiry(about: EnquiryAbout = {}) {
  window.dispatchEvent(new CustomEvent<EnquiryAbout>("rb:enquire", { detail: about }));
}

export function OpenEnquiry({ about, className, children }: { about?: EnquiryAbout; className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => openEnquiry(about)} className={className}>
      {children}
    </button>
  );
}

export type FloatingLook = "trail" | "livery" | "survey" | "night";

/* ======================= floating buttons ======================= */
type TourOption = { slug: string; name: string };

export function FloatingActions({ look, tours, whatsapp }: { look: FloatingLook; tours: TourOption[]; /** wa.me link */ whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState<EnquiryAbout>({});
  const enquire = () => {
    setAbout({});
    setOpen(true);
  };

  // openEnquiry() reaches this from any button on the page
  useEffect(() => {
    const fn = (e: Event) => {
      setAbout((e as CustomEvent<EnquiryAbout>).detail ?? {});
      setOpen(true);
    };
    window.addEventListener("rb:enquire", fn);
    return () => window.removeEventListener("rb:enquire", fn);
  }, []);

  return (
    <>
      <style>{`
        @keyframes rb-wa-ring { 0% { transform: scale(1); opacity: .55 } 100% { transform: scale(1.7); opacity: 0 } }
        @keyframes rb-wa-in { from { opacity: 0; transform: translateY(12px) } }
        @media (prefers-reduced-motion: no-preference) {
          .rb-wa-ring { animation: rb-wa-ring 2.4s ease-out infinite }
          .rb-wa-in { animation: rb-wa-in .6s .8s both cubic-bezier(.2,.8,.2,1) }
        }
      `}</style>

      {look === "trail" && (
        /* Round WhatsApp with a soft pulse, enquiry as an orange pill beside it */
        <>
        {/* phones: one slim capsule, enquiry and WhatsApp side by side */}
        <div className="rb-wa-in fixed bottom-4 right-4 z-30 flex items-center rounded-full bg-[#1C2226] p-1 shadow-[0_10px_28px_rgba(0,0,0,.3)] sm:hidden">
          <button onClick={enquire} className="flex h-10 items-center gap-2 rounded-full pl-3 pr-3.5 text-sm font-bold text-white">
            <Mail className="size-4 text-[#EF7F1A]" /> Enquire
          </button>
          <a href={whatsapp} aria-label="Chat on WhatsApp" className="grid size-10 place-items-center rounded-full bg-[#25D366] text-white">
            <WhatsAppIcon className="size-5" />
          </a>
        </div>
        <div className="rb-wa-in fixed bottom-5 right-5 z-30 flex items-center gap-3 max-sm:hidden">
          <button onClick={enquire} className="flex items-center gap-2 rounded-full bg-[#EF7F1A] py-3.5 pl-4 pr-5 font-bold text-[#1C2226] shadow-[0_12px_30px_rgba(239,127,26,.45)] transition hover:-translate-y-0.5">
            <Mail className="size-5" /> Quick enquiry
          </button>
          <a href={whatsapp} aria-label="Chat on WhatsApp" className="relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_rgba(37,211,102,.45)]">
            <span aria-hidden className="rb-wa-ring absolute inset-0 rounded-full bg-[#25D366]" />
            <WhatsAppIcon className="relative size-7" />
          </a>
        </div>
        </>
      )}

      {look === "livery" && (
        /* Slanted tabs, like the logo lettering */
        <div className="rb-wa-in fixed bottom-6 right-0 z-30 flex flex-col items-end gap-2">
          <a href={whatsapp} className="group flex -skew-x-12 items-center gap-3 bg-[#25D366] py-3 pl-5 pr-8 font-bold text-white shadow-lg transition hover:pr-10">
            <span className="flex skew-x-12 items-center gap-2.5">
              <WhatsAppIcon className="size-6" />
              <span className="max-sm:hidden">WhatsApp us</span>
            </span>
          </a>
          <button onClick={enquire} className="flex -skew-x-12 items-center bg-[#1C2226] py-3 pl-5 pr-8 font-bold text-white shadow-lg transition hover:bg-[#7B1E2A] hover:pr-10">
            <span className="flex skew-x-12 items-center gap-2.5">
              <Mail className="size-5 text-[#F4B223]" />
              <span className="max-sm:hidden">Quick enquiry</span>
            </span>
          </button>
        </div>
      )}

      {look === "survey" && (
        /* A chat-style card: a real person, two clear choices */
        <SurveyCard onEnquire={enquire} whatsapp={whatsapp} />
      )}

      {look === "night" && (
        /* A vertical tab on the edge, and a square WhatsApp key */
        <>
          <button
            onClick={enquire}
            className="fixed right-0 top-1/2 z-30 -translate-y-1/2 rotate-180 rounded-r-xl bg-[#EF7F1A] px-2.5 py-5 text-sm font-bold text-black shadow-lg [writing-mode:vertical-rl] hover:px-3.5 max-sm:hidden"
          >
            Quick enquiry
          </button>
          <div className="rb-wa-in fixed bottom-5 right-5 z-30 flex flex-col gap-2">
            <button onClick={enquire} aria-label="Quick enquiry" className="grid size-14 place-items-center rounded-xl bg-[#EF7F1A] text-black sm:hidden">
              <Mail className="size-6" />
            </button>
            <a href={whatsapp} className="group flex h-14 items-center overflow-hidden rounded-xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md transition-all hover:bg-[#25D366]">
              <span className="grid size-14 shrink-0 place-items-center text-[#25D366] group-hover:text-white">
                <WhatsAppIcon className="size-7" />
              </span>
              <span className="max-w-0 overflow-hidden whitespace-nowrap font-semibold transition-all duration-500 group-hover:max-w-40 group-hover:pr-5">Chat with the crew</span>
            </a>
          </div>
        </>
      )}

      <EnquiryDialog key={`${about.tour ?? ""}|${about.departure?.id ?? ""}|${about.riders ?? ""}|${about.message ?? ""}`} about={about} open={open} onClose={() => setOpen(false)} look={look} tours={tours} whatsapp={whatsapp} />
    </>
  );
}

function SurveyCard({ onEnquire, whatsapp }: { onEnquire: () => void; whatsapp: string }) {
  /* null: card open on desktop, folded to a button on phones */
  const [shut, setShut] = useState<boolean | null>(null);
  const bubble = (
    <button
      onClick={() => setShut(false)}
      aria-label="Open chat options"
      className={`rb-wa-in fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-[#1E3B34] text-white shadow-xl ${shut === null ? "sm:hidden" : ""}`}
    >
      <WhatsAppIcon className="size-7" />
    </button>
  );
  if (shut) return bubble;
  return (
    <>
    {shut === null && bubble}
    <div className={`rb-wa-in fixed bottom-5 right-5 z-30 w-[min(20rem,calc(100vw-2.5rem))] overflow-hidden rounded-3xl bg-white text-[#13201C] shadow-[0_20px_50px_rgba(19,32,28,.3)] ring-1 ring-[#13201C]/10 ${shut === null ? "max-sm:hidden" : ""}`}>
      <div className="flex items-center gap-3 bg-[#1E3B34] p-4 text-white">
        <span className="relative">
          <Image src="/team/sakshi-bhasin.jpg" width={48} height={48} alt="" className="size-11 rounded-full object-cover object-top ring-2 ring-white/70" />
          <span className="absolute bottom-0 right-0 size-3 rounded-full bg-[#25D366] ring-2 ring-[#1E3B34]" />
        </span>
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block font-bold">Sakshi, Royal Bikers</span>
          <span className="text-sm text-white/70">Ask us anything on WhatsApp</span>
        </p>
        <button onClick={() => setShut(true)} aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-white/10">
          <X className="size-4" />
        </button>
      </div>
      <p className="m-4 rounded-2xl rounded-tl-sm bg-[#D9E2E1] px-4 py-3 text-[15px]">Planning a ride? Ask us about dates, bikes or a custom tour.</p>
      <div className="grid grid-cols-2 gap-2 p-4 pt-0 text-sm font-bold">
        <a href={whatsapp} className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-white">
          <WhatsAppIcon className="size-5" /> WhatsApp
        </a>
        <button onClick={onEnquire} className="flex items-center justify-center gap-2 rounded-full border-2 border-[#1E3B34] py-3 text-[#1E3B34]">
          <Mail className="size-4" /> Enquire
        </button>
      </div>
    </div>
    </>
  );
}

/* ======================= quick enquiry popup ======================= */
const accents: Record<FloatingLook, { btn: string; ring: string }> = {
  trail: { btn: "bg-[#EF7F1A] text-[#1C2226]", ring: "focus:ring-[#EF7F1A]" },
  livery: { btn: "bg-[#7B1E2A] text-white", ring: "focus:ring-[#7B1E2A]" },
  survey: { btn: "bg-[#1E3B34] text-white", ring: "focus:ring-[#1E3B34]" },
  night: { btn: "bg-[#EF7F1A] text-black", ring: "focus:ring-[#EF7F1A]" },
};

function EnquiryDialog({ open, onClose, look, about, tours, whatsapp }: { whatsapp: string; tours: TourOption[]; open: boolean; onClose: () => void; look: FloatingLook; about: EnquiryAbout }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [riders, setRiders] = useState(about.riders ?? 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Partial<Record<EnquiryField, string>>>({});
  const [departure, setDeparture] = useState(about.departure ?? null);
  const a = accents[look];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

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
        setSent(get("name").trim().split(/\s+/)[0]);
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
    <dialog
      ref={ref}
      onClose={() => {
        onClose();
        setTimeout(() => setSent(null), 300);
      }}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(60rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-[1.75rem] bg-[#F6F5F2] p-0 text-[#1C2226] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm open:animate-[rb-pop_.35s_cubic-bezier(.2,.8,.2,1)]"
    >
      <style>{`@keyframes rb-pop { from { opacity: 0; transform: translateY(16px) scale(.98) } }`}</style>
      <div className="grid md:grid-cols-[0.85fr_1.15fr]">
        {/* picture side */}
        <div className="relative hidden min-h-full overflow-hidden md:block">
          <Image src={homeTours[0].image} width={900} height={675} sizes="400px" alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-10 w-auto" />
            <p className="mt-5 text-2xl font-bold leading-tight">Tell us how you want to ride. We will plan the rest.</p>
            <ul className="mt-5 grid gap-2 text-sm text-white/80">
              <li className="flex gap-2">
                <Check className="size-4 shrink-0 text-[#EF7F1A]" /> Guided Royal Enfield tours since 2013
              </li>
              <li className="flex gap-2">
                <Check className="size-4 shrink-0 text-[#EF7F1A]" /> Team in India and the UK
              </li>
              <li className="flex gap-2">
                <Check className="size-4 shrink-0 text-[#EF7F1A]" /> Live tracking link for your family
              </li>
            </ul>
          </div>
        </div>

        {/* form side */}
        <div className="relative max-h-[92svh] overflow-y-auto p-6 sm:px-8 sm:py-7">
          <button onClick={() => ref.current?.close()} aria-label="Close" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-[#1C2226]/5 hover:bg-[#1C2226]/10">
            <X className="size-5" />
          </button>

          {sent ? (
            <div className="grid min-h-[420px] place-content-center text-center">
              <span className={`mx-auto grid size-16 place-items-center rounded-full ${a.btn}`}>
                <Check className="size-8" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">Thanks, {sent}</h2>
              <p className="mx-auto mt-3 max-w-sm text-[#1C2226]/70">Your enquiry has reached the Royal Bikers team. We will reply by email, or on WhatsApp if you added your number.</p>
              <button onClick={() => ref.current?.close()} className="mx-auto mt-8 rounded-full border border-[#1C2226]/20 px-6 py-3 font-semibold hover:border-[#1C2226]">
                Back to the site
              </button>
            </div>
          ) : (
            <>
              <h2 className="pr-10 text-2xl font-bold sm:text-3xl">Quick enquiry</h2>
              <p className="mt-1 text-[#1C2226]/65">Ask about a tour, a date or a ride of your own.</p>

              <form onSubmit={submit} className="mt-5 grid gap-x-4 gap-y-3 sm:grid-cols-2">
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
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
