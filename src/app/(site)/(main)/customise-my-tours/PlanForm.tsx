"use client";
/* The private tour form. The panel beside it repeats the visitor's answers as a small route sheet. */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, Loader2, Send } from "lucide-react";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { WhatsAppIcon } from "@/components/design/WhatsAppIcon";
import { months } from "@/app/design/home/content";
import { sendEnquiry } from "@/lib/enquiries/actions";
import { LENGTHS, placeName, STAYS, TRAVEL, type Plan } from "@/lib/enquiries/plan";
import type { EnquiryField } from "@/lib/enquiries/schema";
import { DESTINATIONS, PAUSED_PLACES } from "@/lib/tours/schema";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
type Base = { slug: string; name: string; dest: string; nights: number; image: string };

const lengthOf = (nights: number): Plan["length"] => (nights < 7 ? LENGTHS[0] : nights < 10 ? LENGTHS[1] : nights < 14 ? LENGTHS[2] : LENGTHS[3]);
const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

function Pill({ type, name, checked, onChange, children }: { type: "radio" | "checkbox"; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="cursor-pointer rounded-full border border-[#1C2226]/25 bg-white px-4 py-2.5 font-semibold transition-colors hover:border-[#1C2226] has-[:checked]:border-[#1C2226] has-[:checked]:bg-[#1C2226] has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#EF7F1A]">
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

function Stepper({ label, value, min, set }: { label: string; value: number; min: number; set: (n: number) => void }) {
  const b = "size-12 text-2xl disabled:opacity-30";
  return (
    <div role="group" aria-label={label}>
      <span className="block font-semibold">{label}</span>
      <div className="mt-1.5 flex w-44 items-center justify-between rounded-xl border border-[#1C2226]/20 bg-white">
        <button type="button" className={b} disabled={value <= min} onClick={() => set(value - 1)} aria-label="One less">−</button>
        <output className="text-lg font-bold tabular-nums">{value}</output>
        <button type="button" className={b} disabled={value >= 20} onClick={() => set(value + 1)} aria-label="One more">+</button>
      </div>
    </div>
  );
}

export default function PlanForm({ tours, whatsapp }: { tours: Base[]; whatsapp: string }) {
  const [plan, setPlan] = useState<Plan>({ places: [], length: "", travel: ["Motorcycle"], stay: "", passengers: 0, base: "" });
  const [riders, setRiders] = useState(2);
  const [month, setMonth] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Partial<Record<EnquiryField, string>>>({});
  const [sent, setSent] = useState("");
  const done = useRef<HTMLDivElement>(null);
  const put = (p: Partial<Plan>) => setPlan((old) => ({ ...old, ...p }));
  const base = tours.find((t) => t.slug === plan.base);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const start = (t: Base) => (plan.base === t.slug ? put({ base: "" }) : put({ base: t.slug, places: [t.dest], length: lengthOf(t.nights) }));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "");
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await sendEnquiry({ name: get("name"), email: get("email"), phone: get("phone"), riders, tour: "custom", departure: "", month, message: get("message"), page: window.location.pathname.slice(0, 300), trap: get("rb_extra"), plan });
      if (res.ok) return setSent(get("name").trim().split(/\s+/)[0]);
      setError(res.error);
      setFields(res.fields ?? {});
      const first = Object.keys(res.fields ?? {})[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } catch {
      setError("We couldn't send your enquiry. Check your connection and try again, or message us on WhatsApp.");
    } finally {
      setBusy(false);
    }
  };

  if (sent)
    return (
      <div ref={done} tabIndex={-1} role="status" className="mx-auto grid min-h-[24rem] max-w-xl scroll-mt-10 place-content-center text-center outline-none">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#EF7F1A]">
          <Check className="size-8" />
        </span>
        <h2 className="mt-6 text-3xl font-bold">{`Thanks, ${sent}`}</h2>
        <p className="mt-3 text-lg text-[#1C2226]/80">Your plan has reached the Royal Bikers team. We will come back to you by email, or on WhatsApp if you added your number.</p>
        <Link href="/tours" className="mx-auto mt-8 rounded-full bg-[#1C2226] px-6 py-3 font-bold text-white hover:bg-black">See our tours</Link>
      </div>
    );

  const legend = `${display} mb-4 text-3xl leading-none sm:text-4xl`;
  const field = "mt-1.5 w-full rounded-xl border border-[#1C2226]/20 bg-white px-4 py-3 text-base outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A] aria-invalid:border-[#B42318]";
  const problem = (k: EnquiryField) => fields[k] && <span id={`plan-err-${k}`} className="mt-1 block text-sm font-semibold text-[#B42318]">{fields[k]}</span>;
  const invalid = (k: EnquiryField) => (fields[k] ? { "aria-invalid": true, "aria-describedby": `plan-err-${k}` } : {});
  const optional = <span className="font-normal text-[#1C2226]/65">(optional)</span>;
  const chosenMonth = months.find((m) => m.key === month)?.name;

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="grid min-w-0 grid-cols-1 gap-12 sm:gap-14">
        <fieldset className="min-w-0">
          <legend className={legend}>Start from one of our tours</legend>
          <p className="-mt-2 mb-4 text-[#1C2226]/80">Pick one and change what you like, or skip this and choose the places yourself.</p>
          <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {tours.map((t) => (
              <button key={t.slug} type="button" aria-pressed={plan.base === t.slug} onClick={() => start(t)} className="group relative aspect-[4/5] w-36 shrink-0 snap-start overflow-hidden rounded-2xl bg-[#1C2226] text-left text-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#1C2226] aria-pressed:ring-4 aria-pressed:ring-[#EF7F1A] sm:aspect-[5/4] sm:w-auto">
                {t.image && <Image src={t.image} width={360} height={360} sizes="(max-width: 640px) 9rem, 14rem" alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                {plan.base === t.slug && (
                  <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-[#EF7F1A] text-[#1C2226]">
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                )}
                <span className="absolute inset-x-3 bottom-3">
                  <span className="block font-bold leading-tight">{t.name}</span>
                  <span className="text-sm text-white/85">{`${t.nights} nights`}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className={legend}>Where do you want to ride?</legend>
          <div className="flex flex-wrap gap-2">
            {DESTINATIONS.filter((d) => !PAUSED_PLACES.includes(d.key)).map((d) => (
              <Pill key={d.key} type="checkbox" name="places" checked={plan.places.includes(d.key)} onChange={() => put({ places: toggle(plan.places, d.key) })}>{d.name}</Pill>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className={legend}>When, and for how long?</legend>
          <div className="flex flex-wrap gap-2">
            {LENGTHS.map((l) => (
              <Pill key={l} type="radio" name="length" checked={plan.length === l} onChange={() => put({ length: l })}>{l}</Pill>
            ))}
          </div>
          <label className="mt-5 block max-w-xs">
            <span className="font-semibold">Month</span>
            <select value={month} onChange={(e) => setMonth(e.target.value)} className={field}>
              <option value="">Flexible</option>
              {months.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
            </select>
          </label>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className={legend}>Who is coming?</legend>
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            <Stepper label="Riders" value={riders} min={1} set={setRiders} />
            <Stepper label="Pillions and passengers" value={plan.passengers} min={0} set={(n) => put({ passengers: n })} />
          </div>
          <p className="mb-2 mt-6 font-semibold">How will you travel? Choose all that apply</p>
          <div className="flex flex-wrap gap-2">
            {TRAVEL.map((t) => (
              <Pill key={t} type="checkbox" name="travel" checked={plan.travel.includes(t)} onChange={() => put({ travel: toggle(plan.travel, t) })}>{t}</Pill>
            ))}
          </div>
          <p className="mb-2 mt-6 font-semibold">Where would you like to sleep?</p>
          <div className="flex flex-wrap gap-2">
            {STAYS.map((s) => (
              <Pill key={s} type="radio" name="stay" checked={plan.stay === s} onChange={() => put({ stay: s })}>{s}</Pill>
            ))}
          </div>
        </fieldset>

        <fieldset className="relative min-w-0">
          <legend className={legend}>How do we reach you?</legend>
          <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <label>
              <span className="font-semibold">Your name</span>
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} {...invalid("name")} />
              {problem("name")}
            </label>
            <label>
              <span className="font-semibold">Email</span>
              <input name="email" type="email" required maxLength={160} autoComplete="email" className={field} {...invalid("email")} />
              {problem("email")}
            </label>
            <label>
              <span className="font-semibold">WhatsApp or phone {optional}</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="+44 or +91" maxLength={30} className={field} {...invalid("phone")} />
              {problem("phone")}
            </label>
            <label className="sm:col-span-2">
              <span className="font-semibold">What would make this ride yours? {optional}</span>
              <textarea name="message" rows={4} maxLength={3000} placeholder="Riding experience, places you must see, a birthday on the road..." className={field} {...invalid("message")} />
              {problem("message")}
            </label>
          </div>
          {/* bots fill this in, people never see it */}
          <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
            <input name="rb_extra" tabIndex={-1} autoComplete="off" />
          </div>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-[1.75rem] bg-[#1C2226] p-6 text-white sm:p-8">
          <h2 className={`${display} text-4xl leading-none`}>Your ride so far</h2>
          <dl className="mt-5">
            {([
              ["Where", plan.places.length ? plan.places.map((p) => <span key={p} className="block">{placeName(p)}</span>) : <span className="text-white/65">Open to ideas</span>],
              ["Based on", base ? base.name : null],
              ["When", chosenMonth ?? "Flexible"],
              ["Length", plan.length || <span className="text-white/65">Not decided</span>],
              ["Riders", <span key="r" translate="no">{riders}</span>],
              ["Passengers", plan.passengers ? <span key="p" translate="no">{plan.passengers}</span> : null],
            ] as [string, ReactNode][]).filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 border-t border-white/15 py-3">
                <dt className="text-white/70">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {error && <p role="alert" className="mt-3 rounded-xl bg-[#F6F5F2] px-4 py-3 font-semibold text-[#B42318]">{error}</p>}
          <button type="submit" disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#EF7F1A] px-6 py-4 text-lg font-bold text-[#1C2226] hover:bg-[#F4B223] disabled:opacity-70">
            {busy ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />} <span>{busy ? "Sending" : "Send my plan"}</span>
          </button>
          <p className="mt-3 text-center text-sm text-white/75">This is a question, not a booking. Nothing to pay.</p>
          <a href={whatsapp} className="mt-5 flex items-center justify-center gap-2 font-semibold hover:text-[#F4B223]">
            <WhatsAppIcon className="size-5" /> <span>Or chat on WhatsApp</span>
          </a>
        </div>
      </aside>
    </form>
  );
}
