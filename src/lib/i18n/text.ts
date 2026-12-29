import type { Dict, Foreign } from "./languages";

/* Works on plain pieces of page text, in the browser and on the server. */

const NUM = /\d+(?:[.,]\d+)*/g;
const SHORT = 60;
export const hasWords = (s: string) => /\p{L}{2}/u.test(s);

/** Short texts share one translation whatever the number is: "9 seats left" → "# seats left". */
export function keyOf(text: string) {
  const s = text.replace(/\s+/g, " ").trim();
  return s.length <= SHORT ? s.replace(NUM, "#") : s;
}

const EN = "January February March April May June July August September October November December Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec Sept Monday Tuesday Wednesday Thursday Friday Saturday Sunday Mon Tue Wed Thu Fri Sat Sun to".split(" ");
const DATE_WORDS: Record<Foreign, string[]> = {
  de: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember Jan. Feb. März Apr. Mai Juni Juli Aug. Sept. Okt. Nov. Dez. Sept. Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag Mo Di Mi Do Fr Sa So bis".split(" "),
  fr: "janvier février mars avril mai juin juillet août septembre octobre novembre décembre janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc. sept. lundi mardi mercredi jeudi vendredi samedi dimanche lun. mar. mer. jeu. ven. sam. dim. à".split(" "),
  es: "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre ene. feb. mar. abr. may. jun. jul. ago. sept. oct. nov. dic. sept. lunes martes miércoles jueves viernes sábado domingo lun. mar. mié. jue. vie. sáb. dom. a".split(" "),
};

function date(s: string, lang: Foreign) {
  const words = s.match(/\p{L}+/gu) ?? [];
  if (!words.length || !words.every((w) => EN.includes(w)) || words.every((w) => w === "to" || (w === "May" && s.trim() !== "May" && !/[\d#]/.test(s)))) return null;
  let out = s.replace(/\p{L}+/gu, (w) => DATE_WORDS[lang][EN.indexOf(w)]);
  if (lang === "de") out = out.replace(/(?<!\d)(\d{1,2}) (?=\p{L})/gu, "$1. ").replace(/(\d{1,2}) (?=–)/g, "$1. ");
  if (lang === "es") out = out.replace(/(\p{L}) (\d{4})/gu, "$1 de $2");
  return out;
}

/** 2,900 → 2.900 in German and Spanish, 2 900 in French. Indian grouping (₹3,43,500) stays as it is. */
const numbers = (s: string, lang: Foreign) => s.replace(/(?<![\d,.])\d{1,3}(?:,\d{3})+(?![\d,])|(?<![₹\d,.])\d{1,2}(?:,\d{2})+,\d{3}(?![\d,])/g, (raw) => {
  const n = Number(raw.replaceAll(",", "")).toLocaleString("en-GB");
  return n.replaceAll(",", lang === "fr" ? "\u202f" : ".");
});

/* dictionary lines with gaps in them, ready to match */
type Pattern = { from: string; re: RegExp; to: string };
const GAP = /#|\{n?\}/g;
const patterns = new WeakMap<Dict, Pattern[]>();
function patternsOf(d: Dict) {
  let p = patterns.get(d);
  if (!p) {
    p = Object.entries(d)
      .filter(([k]) => k.includes("{") || (k.includes("#") && k.length > SHORT))
      .map(([k, to]) => ({ from: k, to, re: new RegExp(`^${k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/#/g, "([\\d#][\\d.,]*)").replace(/\{\}/g, "(.{1,60})").replace(/\{n\}/g, "(.{0,30}[\\d#].{0,12})")}$`) }));
    patterns.set(d, p);
  }
  return p;
}
function byPattern(s: string, lang: Foreign, dicts: Dict[]) {
  for (const d of dicts)
    for (const { from, re, to } of patternsOf(d)) {
      const m = s.match(re);
      if (!m) continue;
      // each kind of gap is filled in its own order, as a language may turn the sentence around
      const kinds = from.match(GAP)!;
      const used: Record<string, number> = {};
      return to.replace(GAP, (g) => {
        const nth = (used[g] = (used[g] ?? 0) + 1);
        const part = m[kinds.map((k, i) => (k === g ? i + 1 : 0)).filter(Boolean)[nth - 1]] ?? "";
        return translate(part, lang, dicts) ?? part;
      });
    }
  return null;
}

/** The text in another language, or null to leave it in English. */
export function translate(text: string, lang: Foreign, dicts: Dict[]): string | null {
  const s = text.replace(/\s+/g, " ").trim();
  if (!s) return null;
  let out: string | null = null;
  if (hasWords(s)) {
    const key = keyOf(s);
    const hit = dicts.find((d) => Object.hasOwn(d, key))?.[key];
    if (hit) {
      const nums = key === s ? [] : (s.match(NUM) ?? []);
      let i = 0;
      out = nums.length ? hit.replace(/#/g, () => nums[i++] ?? "#") : hit;
    } else out = date(s, lang) ?? byPattern(s, lang, dicts);
    // "Off road, High altitude", or a bare measure such as "5,200 ft"
    if (!out && s.length <= SHORT && s.includes(", ")) {
      const parts = s.split(", ").map((p) => Object.hasOwn(dicts[0] ?? {}, p) && dicts[0][p]);
      if (parts.every(Boolean)) out = parts.join(", ");
    }
    if (!out && !/^[-\d.,]+ (ft|km)$/.test(s)) return null;
  }
  const done = numbers(out ?? s, lang);
  return done === s ? null : text.match(/^\s*/)![0] + done + text.match(/\s*$/)![0];
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
export const decode = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m)));

/** Every piece of text on a page, the way the browser splits it up. */
export function pageTexts(html: string): string[] {
  const body = html.replace(/<(script|style|noscript|svg|title)\b[\s\S]*?<\/\1>/gi, "<i>").replace(/<head[\s\S]*?<\/head>/i, "");
  const found = new Set<string>();
  const add = (t: string) => {
    const s = decode(t).replace(/\s+/g, " ").trim();
    if (hasWords(s) && !/^(https?:|\S+@\S+$|[A-Z]{3}$)/.test(s)) found.add(keyOf(s));
  };
  for (const t of body.split(/<!--[\s\S]*?-->|<[^>]*>/)) add(t);
  // the page's title and description for Google
  const title = html.match(/<title[^>]*>([^<]*)/i)?.[1];
  if (title) add(title);
  for (const m of html.matchAll(/<meta (?:name|property)="(?:description|og:title|og:description)" content="([^"]*)"/g)) add(m[1]);
  for (const m of body.matchAll(/\s(?:placeholder|aria-label|alt|title)="([^"]*)"/g)) add(m[1]);
  return [...found];
}
