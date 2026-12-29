import "server-only";
import { connectDB } from "@/lib/db";
import { Translation } from "@/models/Translation";
import type { Dict, Foreign } from "./languages";
import { machineTranslate, translationKey } from "./provider";
import { pageTexts, translate } from "./text";
import { uiWords } from "./ui";

const BATCH = 50;
const PER_VISIT = 400; // texts; a very long page finishes on the next visit

/** Everything on a page that the site's own words don't cover. Each text is translated once, then kept. */
export async function pageWords(html: string, lang: Foreign): Promise<{ words: Dict; settled: boolean }> {
  const own = [uiWords(lang)];
  const keys = pageTexts(html).filter((k) => k.length <= 5000 && !Object.hasOwn(own[0], k) && !translate(k, lang, own));

  await connectDB();
  const out: Dict = Object.fromEntries((await Translation.find({ lang, key: { $in: keys } }).lean()).map((t) => [t.key, t.text]));
  const all = keys.filter((k) => !Object.hasOwn(out, k));
  const missing = all.slice(0, PER_VISIT);
  const secret = missing.length ? await translationKey() : "";
  let done = true;
  if (secret) {
    const batches = Array.from({ length: Math.ceil(missing.length / BATCH) }, (_, i) => missing.slice(i * BATCH, (i + 1) * BATCH));
    const results = await Promise.allSettled(
      batches.map(async (texts) => {
        const got = await machineTranslate(secret, texts, lang);
        // a number that went missing would put a wrong figure on the page: keep those in English, and don't pay for them again
        const count = (t: string) => t.match(/#/g)?.length ?? 0;
        const good = texts.map((key, i) => ({ key, text: got[i] && count(key) === count(got[i]) ? got[i] : key }));
        await Translation.bulkWrite(good.map((t) => ({ updateOne: { filter: { lang, key: t.key }, update: { $set: { text: t.text } }, upsert: true } })), { ordered: false });
        for (const t of good) out[t.key] = t.text;
      }),
    );
    for (const r of results)
      if (r.status === "rejected") {
        done = false;
        console.error("Translation failed:", (r.reason as Error).message);
      }
  }
  return { words: out, settled: !all.length || (Boolean(secret) && done && all.length === missing.length) };
}
