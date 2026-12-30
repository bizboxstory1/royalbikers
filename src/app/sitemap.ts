import type { MetadataRoute } from "next";
import { listAddresses } from "@/components/blog/BlogIndex";
import { LANGS } from "@/lib/i18n/languages";
import { hasLanguages, languageLinks, withLang } from "@/lib/i18n/paths";
import { publicContent } from "@/lib/pages/public";
import { SITE_URL as SITE } from "@/lib/site";

/** Every public page in every language it exists in. New tours and posts appear by themselves. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ tours, posts, pages }, lists] = await Promise.all([publicContent(), listAddresses()]);
  const newest = (list: { updated?: string }[]) => list.map((x) => x.updated ?? "").sort().at(-1) || undefined;
  const all: { path: string; updated?: string }[] = [
    { path: "/", updated: newest([...tours, ...posts]) },
    { path: "/tours", updated: newest(tours) },
    ...tours.map((t) => ({ path: `/tours/${t.slug}`, updated: t.updated })),
    { path: "/availability", updated: newest(tours) },
    { path: "/which-motorcycle-tour-is-right-for-me", updated: newest(tours) },
    { path: "/customise-my-tours" },
    { path: "/blog", updated: newest(posts) },
    ...lists.filter((l) => l.cat && l.page === 1).map((l) => ({ path: `/blog/category/${l.cat}`, updated: newest(posts) })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, updated: p.updated })),
    ...pages.map((p) => ({ path: `/${p.slug}`, updated: p.updated })),
    { path: "/contact" },
  ];
  return all.flatMap(({ path, updated }) => {
    if (!hasLanguages(path)) return [{ url: SITE + path, lastModified: updated }];
    const languages = languageLinks(SITE, path);
    return LANGS.map((l) => ({ url: SITE + withLang(l.key, path), lastModified: updated, alternates: { languages } }));
  });
}
