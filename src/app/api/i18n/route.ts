import type { NextRequest } from "next/server";
import { isLang } from "@/lib/i18n/languages";
import { pageWords } from "@/lib/i18n/page";
import { hasLanguages } from "@/lib/i18n/paths";
import { SITE_URL } from "@/lib/site";

export const maxDuration = 60;
// the pages with languages, listed once in paths.ts
const readable = (path: string) => /^\/[a-z0-9/-]{1,200}$/.test(path) && !path.includes("//") && hasLanguages(path);

/**
 * The words of one public page in another language. It reads our own page to find them, so nobody
 * can use this address to translate anything else.
 */
export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang");
  const path = req.nextUrl.searchParams.get("path") ?? "";
  if (!isLang(lang) || lang === "en" || !readable(path)) return Response.json({});

  const origin = process.env.NODE_ENV === "production" ? SITE_URL : req.nextUrl.origin;
  const page = await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!page?.ok) return Response.json({});
  const { words, settled } = await pageWords(await page.text(), lang);
  return Response.json(words, { headers: { "Cache-Control": settled ? "public, max-age=60, s-maxage=600, stale-while-revalidate=86400" : "no-store" } });
}
