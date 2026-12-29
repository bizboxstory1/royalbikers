import "server-only";
import { connectDB } from "@/lib/db";
import { open } from "@/lib/payments/crypto";
import { ServiceKey } from "@/models/Translation";
import type { Foreign } from "./languages";

/* DeepL or Google Cloud Translation. The kind of key tells us which one. */

/** "" when none is saved, null when it can't be read with this site's AUTH_SECRET. */
export async function translationKey(): Promise<string | null> {
  await connectDB();
  return open((await ServiceKey.findOne({ name: "translation" }).lean())?.secret);
}
export const providerName = (key: string) => (key.startsWith("AIza") ? "Google" : "DeepL");

/** Waits and asks again when the service says we are going too fast. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function send(url: string, headers: Record<string, string>, body: unknown, tries = 4): Promise<any> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (res.status === 429 && tries > 1) {
    await new Promise((done) => setTimeout(done, (5 - tries) * 1500 + Math.random() * 1000));
    return send(url, headers, body, tries - 1);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || json?.message || (res.status === 403 ? "the key is not valid" : res.status === 456 ? "this month's free limit is used up" : `error ${res.status}`));
  return json;
}

/** The same way of addressing people as the site's own words in ui.ts: du, vous, tú. */
const FORMALITY: Record<Foreign, string> = { de: "prefer_less", fr: "prefer_more", es: "prefer_less" };

/** Up to 50 texts at a time, in the same order. */
export async function machineTranslate(key: string, texts: string[], lang: Foreign): Promise<string[]> {
  if (providerName(key) === "Google") {
    const r = await send("https://translation.googleapis.com/language/translate/v2", { "X-goog-api-key": key }, { q: texts, source: "en", target: lang, format: "text" });
    return r.data.translations.map((t: { translatedText: string }) => t.translatedText);
  }
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  const r = await send(`https://${host}/v2/translate`, { Authorization: `DeepL-Auth-Key ${key}` }, { text: texts, source_lang: "EN", target_lang: lang.toUpperCase(), formality: FORMALITY[lang], context: "Website of Royal Bikers, a company running guided Royal Enfield motorcycle tours in the Himalaya. # stands for a number." });
  return r.translations.map((t: { text: string }) => t.text);
}
