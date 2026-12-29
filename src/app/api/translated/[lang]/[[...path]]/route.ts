import type { NextRequest } from "next/server";
import { translateHtml } from "@/lib/i18n/html";
import { isLang } from "@/lib/i18n/languages";
import { pageWords } from "@/lib/i18n/page";
import { hasLanguages, withLang } from "@/lib/i18n/paths";
import { uiWords } from "@/lib/i18n/ui";
import { SITE_URL } from "@/lib/site";

export const maxDuration = 60;

/** What /de/tours/kerala answers (see rewrites in next.config.ts): our English page, sent out in German. */
export async function GET(req: NextRequest, { params }: RouteContext<"/api/translated/[lang]/[[...path]]">) {
  const { lang, path: parts = [] } = await params;
  if (!isLang(lang) || lang === "en") return new Response("Not found", { status: 404 });
  const path = `/${parts.map(encodeURIComponent).join("/")}`;
  const go = (to: string, status = 307) => new Response(null, { status, headers: { Location: to } });
  if (path === "/") return go(`/${lang}/design/home`);
  if (!hasLanguages(path)) return go(path);

  const dev = process.env.NODE_ENV !== "production";
  const page = await fetch((dev ? req.nextUrl.origin : SITE_URL) + path, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(20000) });
  const to = page.headers.get("location");
  if (to) return go(withLang(lang, to.replace(SITE_URL, "")), page.status);

  const html = await page.text();
  const { words, settled } = await pageWords(html, lang);
  return new Response(translateHtml(html, lang, [uiWords(lang), words], SITE_URL), {
    status: page.status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Language": lang,
      Vary: "RSC, Next-Action",
      "Cache-Control": page.ok && settled && !dev ? "public, max-age=0, s-maxage=300, stale-while-revalidate=86400" : "no-store",
    },
  });
}
