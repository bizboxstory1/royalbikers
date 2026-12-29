"use client";

import Image from "@/components/Image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { LANGS, type Lang } from "@/lib/i18n/languages";
import { withLang } from "@/lib/i18n/paths";
import { CURRENCY_NAME, SYMBOL } from "@/lib/money";
import { CURRENCIES } from "@/lib/tours/schema";
import { useCurrency, type Cur } from "./currency";
import { saveLang, useLang } from "./lang";

const CUR_FLAG: Record<Cur, string> = { GBP: "gb", INR: "in", USD: "us", EUR: "eu" };

const Flag = ({ code, className = "h-[18px] w-6" }: { code: string; className?: string }) => <Image src={`/flags/${code}.svg`} alt="" width={24} height={18} className={`${className} shrink-0 rounded-[3px] object-cover ring-1 ring-black/15`} />;

/** One button for language and currency. `trigger` is the colour of the button, to match the header it sits in. */
export default function LocaleSwitch({ trigger = "glass" }: { trigger?: "glass" | "light" }) {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useCurrency(CURRENCIES);
  const lang = useLang();
  const router = useRouter();
  const choose = (l: Lang) => {
    saveLang(l);
    const { pathname, search, hash } = window.location;
    const to = withLang(l, pathname);
    if (to !== pathname) router.push(to + search + hash, { scroll: false });
  };
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const now = LANGS.find((l) => l.key === lang)!;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const row = (on: boolean) => `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold transition focus-visible:outline-2 focus-visible:outline-[#EF7F1A] ${on ? "bg-[#1C2226] text-white" : "hover:bg-[#1C2226]/[0.07]"}`;
  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label="Language and currency"
        onClick={() => setOpen(!open)}
        className={`flex h-10 items-center gap-2 rounded-full px-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF7F1A] ${trigger === "glass" ? "bg-black/30 text-white ring-1 ring-white/40 backdrop-blur-sm hover:bg-black/50" : "bg-white text-[#13201C] ring-1 ring-black/10 hover:ring-black/30"}`}
      >
        <Flag code={now.flag} />
        <span translate="no" className="whitespace-nowrap">
          {SYMBOL[cur]}
          <span className="max-sm:hidden"> {cur}</span>
        </span>
        <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-2rem))] rounded-3xl bg-white p-3 text-[15px] text-[#1C2226] shadow-[0_24px_60px_rgba(0,0,0,.3)] max-sm:fixed max-sm:inset-x-4 max-sm:top-20 max-sm:mt-0 max-sm:w-auto">
          <p className="px-3 pb-1 pt-1 text-sm text-[#1C2226]/70">Language</p>
          <div role="radiogroup" aria-label="Language" translate="no" className="grid grid-cols-2 gap-1">
            {LANGS.map((l) => (
              <button key={l.key} type="button" role="radio" aria-checked={l.key === lang} lang={l.key} onClick={() => choose(l.key)} className={row(l.key === lang)}>
                <Flag code={l.flag} /> {l.name}
              </button>
            ))}
          </div>
          <p className="mt-3 border-t border-[#1C2226]/10 px-3 pb-1 pt-3 text-sm text-[#1C2226]/70">Currency</p>
          <div role="radiogroup" aria-label="Currency" className="grid gap-1">
            {CURRENCIES.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={c === cur} onClick={() => setCur(c)} className={row(c === cur)}>
                <Flag code={CUR_FLAG[c]} />
                <span translate="no" className="w-16 tabular-nums">
                  {SYMBOL[c]} {c}
                </span>
                <span className="flex-1 font-normal opacity-75">{CURRENCY_NAME[c]}</span>
                {c === cur && <Check className="size-4 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
