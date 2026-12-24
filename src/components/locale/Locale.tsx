"use client";

import { Suspense, useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { Rates } from "@/lib/money";
import { isLang, type Dict, type Foreign, type Lang } from "@/lib/i18n/languages";
import { translate } from "@/lib/i18n/text";
import { RatesProvider } from "./currency";

/* The visitor's language, remembered on this device. A link with ?lang=de opens in German. */
const KEY = "rb-lang";
const subscribe = (fn: () => void) => {
  window.addEventListener("rb:lang", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("rb:lang", fn);
    window.removeEventListener("storage", fn);
  };
};
const read = (): Lang => {
  const v = localStorage.getItem(KEY);
  return isLang(v) ? v : "en";
};
export const setLang = (l: Lang) => {
  localStorage.setItem(KEY, l);
  window.dispatchEvent(new Event("rb:lang"));
};
export const useLang = () => useSyncExternalStore(subscribe, read, () => "en" as Lang);

const ATTRS = ["placeholder", "aria-label", "alt", "title"];
const SKIP = "script,style,noscript,textarea,[translate=no],[contenteditable]";
type Seen = { en: string; out: string };

/* React compares the server's English with the page as it takes over each part, some parts later than
   others. Text it hasn't reached yet must wait, or it would throw that part away and draw it again. */
const taken = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
const PATIENCE = 4000; // after this, what is left was never React's: the map's buttons, blog text

/**
 * Swaps the words on the page in place. React keeps working with the same text nodes; whenever it
 * writes new English text, the observer translates that too.
 */
function run(lang: Foreign, path: string) {
  const texts = new Map<Text, Seen>();
  const attrs = new Map<Element, Map<string, Seen>>();
  let dicts: Dict[] = [];
  let stopped = false;
  const began = Date.now();
  const waiting = new Set<Text | Element>();
  const ready = (n: Text | Element, el: Element) => {
    if (taken(el) || Date.now() - began > PATIENCE) return true;
    waiting.add(n);
    return false;
  };

  const next = (cur: string, seen: Seen | undefined) => {
    const en = seen && seen.out === cur ? seen.en : cur;
    return { en, out: translate(en, lang, dicts) ?? en };
  };
  const text = (n: Text) => {
    const cur = n.nodeValue ?? "";
    if (!cur.trim() || !n.parentElement || n.parentElement.closest(SKIP) || !ready(n, n.parentElement)) return;
    const s = next(cur, texts.get(n));
    if (s.out === s.en && !texts.has(n)) return;
    texts.set(n, s);
    // an option without its own value sends its text to the server, so keep that in English
    const p = n.parentElement;
    if (p instanceof HTMLOptionElement && !p.hasAttribute("value")) p.setAttribute("value", s.en.trim());
    if (s.out !== cur) n.nodeValue = s.out;
  };
  const attr = (el: Element, name: string) => {
    const cur = el.getAttribute(name);
    if (!cur || el.closest("[translate=no]") || !ready(el, el)) return;
    const seen = attrs.get(el) ?? new Map<string, Seen>();
    const s = next(cur, seen.get(name));
    if (s.out === s.en && !seen.has(name)) return;
    attrs.set(el, seen.set(name, s));
    if (s.out !== cur) el.setAttribute(name, s.out);
  };
  const walk = (root: Node) => {
    if (root instanceof Text) return text(root);
    if (!(root instanceof Element)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n: Node | null = root; n; n = w.nextNode()) {
      if (n instanceof Text) text(n);
      else for (const a of ATTRS) if ((n as Element).hasAttribute(a)) attr(n as Element, a);
    }
  };

  const watch = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") text(m.target as Text);
      else if (m.type === "attributes") attr(m.target as Element, m.attributeName!);
      else {
        m.addedNodes.forEach(walk);
        // let go of text that has left the page
        if (texts.size > 4000) for (const n of texts.keys()) if (!n.isConnected) texts.delete(n);
      }
    }
  });

  const poll = setInterval(() => {
    const again = [...waiting];
    waiting.clear();
    for (const n of again) {
      if (!n.isConnected) continue;
      if (n.nodeType === Node.TEXT_NODE) text(n as Text);
      else for (const a of ATTRS) attr(n as Element, a);
    }
    if (!waiting.size && Date.now() - began > PATIENCE) clearInterval(poll);
  }, 120);

  const use = (d: Dict[]) => {
    if (stopped) return;
    dicts = d;
    walk(document.body);
  };
  (async () => {
    const [ui, page] = [import("@/lib/i18n/ui").then((m) => m.uiWords(lang)), fetch(`/api/i18n?lang=${lang}&path=${encodeURIComponent(path)}`).then((r) => (r.ok ? (r.json() as Promise<Dict>) : {})).catch(() => ({}) as Dict)];
    const own = await ui;
    if (stopped) return;
    document.documentElement.lang = lang;
    use([own]);
    watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    use([own, await page]);
  })();

  return () => {
    stopped = true;
    clearInterval(poll);
    watch.disconnect();
    document.documentElement.lang = "en";
    for (const [n, s] of texts) if (n.nodeValue === s.out) n.nodeValue = s.en;
    for (const [el, m] of attrs) for (const [a, s] of m) if (el.getAttribute(a) === s.out) el.setAttribute(a, s.en);
  };
}

/** Puts the page in the chosen language. The admin and the design picker stay in English. */
function Translator() {
  const lang = useLang();
  const path = usePathname();

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("lang");
    if (isLang(asked)) setLang(asked);
  }, []);

  useEffect(() => {
    if (lang === "en" || path === "/" || path.startsWith("/admin")) return;
    let stop = () => {};
    // let React finish taking over the page first
    const t = setTimeout(() => (stop = run(lang, path)), 60);
    return () => {
      clearTimeout(t);
      stop();
    };
  }, [lang, path]);

  return null;
}

/** Wraps the whole site: today's rates for prices, and the chosen language for words. */
export default function Locale({ rates, children }: { rates: Rates | null; children: React.ReactNode }) {
  return (
    <RatesProvider value={rates}>
      {children}
      <Suspense>
        <Translator />
      </Suspense>
    </RatesProvider>
  );
}
