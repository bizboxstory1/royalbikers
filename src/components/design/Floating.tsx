"use client";
/* Floating WhatsApp + quick enquiry, styled differently for each home page option,
   and the quick enquiry popup form they open. */
import Image from "@/components/Image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Mail, X } from "lucide-react";
import { homeTours } from "@/app/design/home/content";
import EnquiryForm, { accents } from "./EnquiryForm";
import { WhatsAppIcon } from "./WhatsAppIcon";

export { WhatsAppIcon };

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
function EnquiryDialog({ open, onClose, look, about, tours, whatsapp }: { whatsapp: string; tours: TourOption[]; open: boolean; onClose: () => void; look: FloatingLook; about: EnquiryAbout }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState<string | null>(null);
  const a = accents[look];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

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
              <h2 className="mt-6 text-3xl font-bold">{`Thanks, ${sent}`}</h2>
              <p className="mx-auto mt-3 max-w-sm text-[#1C2226]/70">Your enquiry has reached the Royal Bikers team. We will reply by email, or on WhatsApp if you added your number.</p>
              <button onClick={() => ref.current?.close()} className="mx-auto mt-8 rounded-full border border-[#1C2226]/20 px-6 py-3 font-semibold hover:border-[#1C2226]">
                Back to the site
              </button>
            </div>
          ) : (
            <>
              <h2 className="pr-10 text-2xl font-bold sm:text-3xl">Quick enquiry</h2>
              <p className="mt-1 text-[#1C2226]/65">Ask about a tour, a date or a ride of your own.</p>

              <div className="mt-5">
                <EnquiryForm about={about} look={look} tours={tours} whatsapp={whatsapp} onSent={setSent} />
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
