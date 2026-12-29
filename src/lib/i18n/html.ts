import type { Dict, Foreign } from "./languages";
import { withLang } from "./paths";
import { decode, translate } from "./text";

/*
 * Turns a finished English page into another language before it leaves the server, so search engines
 * and visitors get it translated from the first byte.
 *
 * React checks the page against its own English text when it takes over in the browser. Every changed
 * element therefore carries its English in data-en, and KEEPER makes the browser answer React's
 * question with that. Locale.tsx removes this again once React is done.
 */

type Original = { t?: (string | 0)[]; a?: Record<string, string> };
type Open = { name: string; at: number; tag: string; skip: boolean; texts: (string | 0)[]; attrs: Record<string, string> };

const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const RAW = new Set(["script", "style", "noscript", "textarea"]);
const ATTRS = ["placeholder", "aria-label", "alt", "title"];
const META = /\s(?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)"/;
const encode = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Runs in the <head>, before anything else: see above. */
const KEEPER = `(()=>{const S=window.__rbEn=new Map,D=Object.defineProperty,T=n=>n.nodeType===3;
const own=(o,k,get)=>D(o,k,{configurable:true,get,set(v){delete o[k];S.delete(o);o[k]=v}});
const text=(n,en)=>{if(en&&!S.has(n)){S.set(n,en);own(n,"nodeValue",()=>en)}};
const texts=e=>{[...e.childNodes].filter(T).forEach((n,i)=>text(n,e.__t[i]))};
const el=e=>{const d=e.getAttribute("data-en");if(d===null)return;e.removeAttribute("data-en");const o=JSON.parse(d);
if(o.t){e.__t=o.t;texts(e);own(e,"textContent",()=>[...e.childNodes].map(n=>T(n)?n.nodeValue:n.nodeType===1?n.textContent:"").join(""))}
if(o.a){e.__a=o.a;e.getAttribute=k=>k in o.a?o.a[k]:Element.prototype.getAttribute.call(e,k)}};
const see=l=>{for(const m of l)for(const n of m.addedNodes){if(T(n)){if(m.target.__t)texts(m.target)}else if(n.nodeType===1){el(n);n.querySelectorAll("[data-en]").forEach(el)}}};
const w=new MutationObserver(see);w.observe(document,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",()=>{see(w.takeRecords());w.disconnect()})})()`;

/** The end of a tag that starts at `i`, minding ">" inside quotes. */
function tagEnd(html: string, i: number) {
  let quote = "";
  for (let j = i + 1; j < html.length; j++) {
    const c = html[j];
    if (quote) quote = c === quote ? "" : quote;
    else if (c === '"' || c === "'") quote = c;
    else if (c === ">") return j + 1;
  }
  return html.length;
}

export function translateHtml(html: string, lang: Foreign, dicts: Dict[], site: string) {
  const out: string[] = [];
  const stack: Open[] = [];
  const lower = html.toLowerCase();
  const say = (s: string) => translate(s, lang, dicts);

  /** Swaps an attribute's value and notes the English. */
  const swap = (o: { tag: string; attrs: Record<string, string> }, name: string, to: (v: string) => string | null, note = true) => {
    o.tag = o.tag.replace(new RegExp(`(\\s${name}=")([^"]*)"`), (all, start: string, raw: string) => {
      const en = decode(raw);
      const v = to(en);
      if (v === null || v === en) return all;
      if (note) o.attrs[name] = en;
      return `${start}${encode(v)}"`;
    });
  };
  const write = (o: Pick<Open, "tag" | "texts" | "attrs">) => {
    const en: Original = {};
    if (o.texts.some(Boolean)) en.t = o.texts;
    if (Object.keys(o.attrs).length) en.a = o.attrs;
    return Object.keys(en).length ? o.tag.replace(/\s*\/?>$/, (end) => ` data-en="${encode(JSON.stringify(en))}"${end}`) : o.tag;
  };
  const close = (o: Open) => {
    out[o.at] = write(o);
  };

  for (let i = 0; i < html.length; ) {
    if (html[i] !== "<") {
      const end = html.indexOf("<", i);
      const raw = html.slice(i, end < 0 ? undefined : end);
      i += raw.length;
      const parent = stack.at(-1);
      const en = decode(raw);
      const v = parent && !parent.skip ? say(en) : null;
      parent?.texts.push(v === null ? 0 : en);
      out.push(v === null ? raw : encode(v));
      // an option without its own value sends its text to the server, so keep that in English
      if (v !== null && parent!.name === "option" && !/\svalue=/.test(parent!.tag)) parent!.tag = parent!.tag.replace(/>$/, ` value="${encode(en.trim())}">`);
      continue;
    }
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      const stop = end < 0 ? html.length : end + 3;
      out.push(html.slice(i, stop));
      i = stop;
      continue;
    }
    const end = tagEnd(html, i);
    const tag = html.slice(i, end);
    i = end;
    const name = tag.match(/^<\/?([a-zA-Z][\w:-]*)/)?.[1].toLowerCase();
    if (!name) {
      out.push(tag); // <!DOCTYPE html>
      continue;
    }
    if (tag[1] === "/") {
      const at = stack.findLastIndex((o) => o.name === name);
      if (at >= 0) stack.splice(at).forEach(close);
      out.push(tag);
      continue;
    }

    const parent = stack.at(-1);
    const o: Open = { name, at: out.length, tag, texts: [], attrs: {}, skip: Boolean(parent?.skip) || RAW.has(name) || /\s(translate="no"|contenteditable)/i.test(tag) };
    if (name === "html") o.tag = tag.replace(/\slang="[^"]*"/, ` lang="${lang}"`);
    if (name === "a") swap(o, "href", (v) => withLang(lang, v), false);
    if (name === "link" && /\srel="canonical"/.test(tag)) swap(o, "href", (v) => (v.startsWith(`${site}/`) ? site + withLang(lang, v.slice(site.length)) : v));
    if (name === "meta") {
      if (META.test(tag)) swap(o, "content", say);
      if (/\sproperty="og:url"/.test(tag)) swap(o, "content", (v) => (v.startsWith(`${site}/`) ? site + withLang(lang, v.slice(site.length)) : v));
    } else if (!/\s(translate="no")/.test(tag) && !stack.some((s) => /\stranslate="no"/.test(s.tag))) for (const a of ATTRS) if (tag.includes(` ${a}="`)) swap(o, a, say);
    out.push(o.tag);

    if (RAW.has(name)) {
      out[o.at] = write(o);
      const stop = lower.indexOf(`</${name}`, i);
      out.push(html.slice(i, stop < 0 ? undefined : stop));
      i = stop < 0 ? html.length : stop;
    } else if (VOID.has(name) || tag.endsWith("/>")) out[o.at] = write(o);
    else stack.push(o);
    if (name === "head") out.push(`<script>${KEEPER}</script>`);
  }
  stack.forEach(close);
  return out.join("");
}
