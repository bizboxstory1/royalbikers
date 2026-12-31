"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Rates } from "@/lib/money";
import { isLang, type Dict, type Foreign } from "@/lib/i18n/languages";
import { hasLanguages, splitLang, withLang } from "@/lib/i18n/paths";
import { translate } from "@/lib/i18n/text";
import { RatesProvider } from "./currency";
import { langChanged, saveLang, useLang } from "./lang";

const ATTRS = ["placeholder", "aria-label", "alt", "title"];
const SKIP = "script,style,noscript,textarea,[translate=no],[contenteditable]";
type Seen = { en: string; out: string };
/** A page from /de, /fr or /es arrives translated. Its English is kept here: see src/lib/i18n/html.ts. */
declare global {
  interface Window {
    __rbEn?: Map<Text, string>;
  }
}
type Kept = Element & { __a?: Record<string, string> };

/* React compares the server's English with the page as it takes over each part, some parts later than
   others. Text it hasn't reached yet must wait, or it would throw that part away and draw it again. */
const taken = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
const PATIENCE = 6000; // after this, what is left was never React's: the map's buttons, blog text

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
  const kept = window.__rbEn;
  const arrived = Boolean(kept?.size);
  const waiting = new Set<Text | Element>();
  const ready = (n: Text | Element, el: Element) => {
    if (taken(el) || Date.now() - began > PATIENCE) return true;
    waiting.add(n);
    return false;
  };

  const next = (cur: string, seen: Seen | undefined) => {
    const en = seen && seen.out === cur ? seen.en : cur;
    return { en, out: translate(en, lang, dicts) ?? (seen && seen.out === cur ? cur : en) };
  };
  /** React is done with this text: show the browser's own value again and remember the English. */
  const adopt = (n: Text) => {
    const en = kept?.get(n);
    if (en === undefined) return;
    kept!.delete(n);
    delete (n as { nodeValue?: unknown }).nodeValue;
    delete (n.parentElement as { textContent?: unknown } | null)?.textContent;
    texts.set(n, { en, out: n.nodeValue ?? "" });
  };
  const adoptAttrs = (el: Kept) => {
    if (!el.__a) return;
    const seen = attrs.get(el) ?? new Map<string, Seen>();
    const en = el.__a;
    delete el.__a;
    delete (el as { getAttribute?: unknown }).getAttribute;
    for (const a of ATTRS) if (a in en) seen.set(a, { en: en[a], out: Element.prototype.getAttribute.call(el, a) ?? "" });
    attrs.set(el, seen);
  };
  const text = (n: Text) => {
    if (!n.nodeValue?.trim() || !n.parentElement || n.parentElement.closest(SKIP) || !ready(n, n.parentElement)) return;
    adopt(n);
    const cur = n.nodeValue ?? "";
    const s = next(cur, texts.get(n));
    if (s.out === s.en && !texts.has(n)) return;
    texts.set(n, s);
    // an option without its own value sends its text to the server, so keep that in English
    const p = n.parentElement;
    if (p instanceof HTMLOptionElement && !p.hasAttribute("value")) p.setAttribute("value", s.en.trim());
    if (s.out !== cur) n.nodeValue = s.out;
  };
  const attr = (el: Element, name: string) => {
    if (!el.hasAttribute(name) || el.closest("[translate=no]") || !ready(el, el)) return;
    adoptAttrs(el);
    const cur = el.getAttribute(name);
    if (!cur) return;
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
    document.head.querySelectorAll("title").forEach(walk);
  };
  (async () => {
    const [ui, page] = [import("@/lib/i18n/ui").then((m) => m.uiWords(lang)), fetch(`/api/i18n?lang=${lang}&path=${encodeURIComponent(path)}`).then((r) => (r.ok ? (r.json() as Promise<Dict>) : {})).catch(() => ({}) as Dict)];
    const own = await ui;
    if (stopped) return;
    document.documentElement.lang = lang;
    // a page that arrived translated waits for all its words, so nothing falls back to English
    if (!arrived) use([own]);
    else await page;
    watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    watch.observe(document.head, { subtree: true, childList: true, characterData: true });
    use([own, await page]);
  })();

  return () => {
    stopped = true;
    clearInterval(poll);
    watch.disconnect();
    document.documentElement.lang = "en";
    for (const n of [...(kept?.keys() ?? [])]) adopt(n);
    for (const [n, s] of texts) if (n.nodeValue === s.out) n.nodeValue = s.en;
    for (const [el, m] of attrs) for (const [a, s] of m) if (el.getAttribute(a) === s.out) el.setAttribute(a, s.en);
  };
}

/** Puts the page in the chosen language. The admin and the design picker stay in English. */
function Translator() {
  const lang = useLang();
  const address = usePathname();
  const { path } = splitLang(address);
  const router = useRouter();
  const first = useRef(true);

  useEffect(() => {
    // The address decides: the plain one is always English, whatever was read before.
    // Booking and account pages have one address, so they follow the page seen last.
    const here = splitLang(window.location.pathname);
    const query = new URLSearchParams(window.location.search);
    const asked = query.get("lang");
    const arriving = first.current;
    first.current = false;
    if (here.lang) saveLang(here.lang);
    else if (arriving && isLang(asked)) saveLang(asked);
    else if (hasLanguages(here.path)) saveLang("en");
    else langChanged();
    // older links ending in ?lang=de still open the German page
    if (!arriving || here.lang || !isLang(asked) || asked === "en" || !hasLanguages(here.path)) return;
    query.delete("lang");
    router.replace(withLang(asked, here.path) + (query.size ? `?${query}` : "") + window.location.hash, { scroll: false });
  }, [address, router]);

  useEffect(() => {
    if (lang === "en" || path === "/design" || path.startsWith("/admin")) return;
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
