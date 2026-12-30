import { isLang, LANGS, type Lang } from "./languages";

/* English lives at the plain address, the others under /de, /fr and /es. */

/** Public pages that exist in every language. Booking and account pages have one address. */
const PAGES = /^\/(?:$|(tours|blog|availability|faqs|about|contact|customise-my-tours|which-motorcycle-tour-is-right-for-me|design\/(a|b|c))(\/|$))/;
export const hasLanguages = (path: string) => PAGES.test(path);

/** "/de/tours" → de and "/tours". No language in the address gives null. */
export function splitLang(path: string): { lang: Exclude<Lang, "en"> | null; path: string } {
  const first = path.split("/")[1];
  return isLang(first) && first !== "en" ? { lang: first, path: path.slice(first.length + 1) || "/" } : { lang: null, path };
}

/** The same page in another language. Works with "?" and "#", and leaves other links as they are. */
export function withLang(lang: Lang, href: string) {
  if (!href.startsWith("/")) return href;
  const { path } = splitLang(href);
  return lang !== "en" && hasLanguages(path.split(/[?#]/)[0]) ? `/${lang}${path}`.replace(/\/(?=[?#]|$)/, "") : path;
}

/** For a page's metadata: tells Google where each language is. */
export const languageLinks = (site: string, path: string) => ({ ...Object.fromEntries(LANGS.map((l) => [l.key, site + withLang(l.key, path)])), "x-default": site + path });
