"use client";

import { useSyncExternalStore } from "react";
import { isLang, type Lang } from "@/lib/i18n/languages";
import { hasLanguages, splitLang } from "@/lib/i18n/paths";

/* The address decides the language: /de/tours is German, /tours English. Booking and account pages
   have one address, so they use the language of the page seen last on this device. */
const KEY = "rb-language";
const EVENT = "rb:lang";
const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener("popstate", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("popstate", fn);
    window.removeEventListener("storage", fn);
  };
};
/** null when no page was opened on this device yet. */
const savedLang = (): Lang | null => {
  const v = localStorage.getItem(KEY);
  return isLang(v) ? v : null;
};
const read = (): Lang => {
  const { lang, path } = splitLang(window.location.pathname);
  return lang ?? (hasLanguages(path) ? "en" : (savedLang() ?? "en"));
};
export const langChanged = () => window.dispatchEvent(new Event(EVENT));
export const saveLang = (l: Lang) => {
  localStorage.setItem(KEY, l);
  langChanged();
};
export const useLang = () => useSyncExternalStore(subscribe, read, () => "en" as Lang);
