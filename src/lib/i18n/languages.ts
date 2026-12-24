/** Languages on the website. To add one: its line here, a flag in public/flags, a column in ./ui and its month names in ./text. */
export const LANGS = [
  { key: "en", name: "English", flag: "gb" },
  { key: "de", name: "Deutsch", flag: "de" },
  { key: "fr", name: "Français", flag: "fr" },
  { key: "es", name: "Español", flag: "es" },
] as const;
export type Lang = (typeof LANGS)[number]["key"];
export type Foreign = Exclude<Lang, "en">;
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.key === v);
export type Dict = Record<string, string>;
