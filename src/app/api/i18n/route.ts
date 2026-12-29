import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { isLang, type Dict } from "@/lib/i18n/languages";
import { machineTranslate, translationKey } from "@/lib/i18n/provider";
import { pageTexts, translate } from "@/lib/i18n/text";
import { uiWords } from "@/lib/i18n/ui";
import { SITE_URL } from "@/lib/site";
import { Translation } from "@/models/Translation";

export const maxDuration = 60;
const PAGES = /^\/((tours|blog|design)(\/[a-z0-9-]{1,120})?|availability)?$/;
const BATCH = 50;
const PER_VISIT = 400; // texts; a very long page finishes on the next visit

/**
 * The words of one public page in another language. It reads our own page to find them, so nobody
 * can use this address to translate anything else. Each text is translated once, then kept.
 */
export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang");
  const path = req.nextUrl.searchParams.get("path") ?? "";
  if (!isLang(lang) || lang === "en" || !PAGES.test(path)) return Response.json({});

  const origin = process.env.NODE_ENV === "production" ? SITE_URL : req.nextUrl.origin;
  const page = await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!page?.ok) return Response.json({});
  const own = [uiWords(lang)];
  const keys = pageTexts(await page.text()).filter((k) => k.length <= 5000 && !Object.hasOwn(own[0], k) && !translate(k, lang, own));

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
  const settled = !all.length || (secret && done && all.length === missing.length);
  return Response.json(out, { headers: { "Cache-Control": settled ? "public, max-age=60, s-maxage=600, stale-while-revalidate=86400" : "no-store" } });
}
