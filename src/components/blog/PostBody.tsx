import { cloudinaryLoader, isCloudinary } from "@/lib/cloudinary-loader";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { OpenEnquiry } from "@/components/design/Floating";
import { getPostCards } from "@/lib/blog/data";
import { postJsonLd } from "@/lib/blog/jsonld";
import { getContact } from "@/lib/contact/data";
import { longDate, plain, readMinutes, type Post } from "@/lib/blog/schema";
import { Price } from "@/components/locale/currency";
import { initials } from "@/lib/people/schema";
import { getTourCards } from "@/lib/tours/data";
import { slugify } from "@/lib/tours/schema";
import { SITE_URL as SITE } from "@/lib/site";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

/** Photos inside the article: the browser picks the size that fits its screen. */
const bodySrc = (src: string) => {
  if (!isCloudinary(src)) return `src="${src}"`;
  const at = (width: number) => cloudinaryLoader({ src, width });
  return `src="${at(1200)}" srcset="${[640, 828, 1200].map((w) => `${at(w)} ${w}w`).join(", ")}" sizes="(min-width: 768px) 44rem, 100vw"`;
};

/** Gives every main heading an id, and lists them for the contents. */
function withContents(html: string) {
  const items: { id: string; text: string }[] = [];
  const body = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (all, attrs: string, inner: string) => {
    const text = plain(inner);
    if (!text) return "";
    const base = slugify(text) || "part";
    let id = base;
    for (let n = 2; items.some((i) => i.id === id); n++) id = `${base}-${n}`;
    items.push({ id, text });
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });
  return { body: body.replace(/<img ([^>]*?)src="([^"]+)"/g, (_, before: string, src: string) => `<img loading="lazy" decoding="async" ${before}${bodySrc(src)}`), items };
}

/** A whole blog post page. Also used for the admin preview of a draft. */
export default async function PostBody({ post }: { post: Post }) {
  const contact = await getContact();
  const [{ tours }, cards] = await Promise.all([getTourCards(), getPostCards()]);
  const { body, items } = withContents(post.body);
  const links = post.faqs.length ? [...items, { id: "faqs", text: "Questions riders ask" }] : items;
  const shown = post.tours.flatMap((s) => tours.filter((t) => t.slug === s && t.href));
  const others = cards.filter((c) => c.id !== post.id);
  const more = [...others.filter((c) => post.category && c.category === post.category), ...others.filter((c) => !post.category || c.category !== post.category)].slice(0, 3);
  return (
    <>
      {postJsonLd(post, post.by, SITE, contact, post.updatedAt).map((block, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, "\\u003c") }} />
      ))}

      <section className={`bg-[#1C2226] text-white ${post.cover ? "pb-28 sm:pb-52" : "pb-14"}`}>
        <div className="h-20 sm:h-[5.5rem]" />
        <div className={`${wrap} pt-6 sm:pt-12`}>
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-white/75">
            <Link href="/design/home" className="hover:text-white">Home</Link>
            <ChevronRight className="size-3.5" />
            <Link href="/blog" className="hover:text-white">Blog</Link>
          </nav>
          <h1 className={`${display} max-w-5xl text-balance text-[clamp(2.4rem,5.4vw,4.75rem)] leading-[0.95]`}>{post.title}</h1>
          {post.excerpt && <p className="mt-5 max-w-2xl text-lg leading-snug text-white/80">{post.excerpt}</p>}
          <div className="mt-7 flex items-center gap-3">
            <Face by={post.by} className="size-11" />
            <p className="leading-tight">
              <span className="block font-bold">{post.by.name}</span>
              <span className="text-sm text-white/75">
                <time dateTime={post.date}>{longDate(post.date)}</time>, {readMinutes(post.body)} min read
              </span>
            </p>
          </div>
        </div>
      </section>

      <main className={`${wrap} pb-20 sm:pb-28`}>
        {post.cover && <Image src={post.cover.url} width={1600} height={900} sizes="100vw" loading="eager" fetchPriority="high" alt={post.cover.alt} className="relative -mt-16 aspect-[16/10] w-full rounded-2xl object-cover sm:-mt-40 sm:aspect-[21/9] sm:rounded-3xl" />}
        <div className="mt-10 grid grid-cols-1 gap-10 sm:mt-16 lg:grid-cols-[17rem_minmax(0,44rem)] lg:gap-20">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            {items.length > 1 && (
              <>
                <details className="group rounded-2xl bg-white lg:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-bold [&::-webkit-details-marker]:hidden">
                    In this post <ChevronDown className="size-5 transition group-open:rotate-180" />
                  </summary>
                  <Contents items={links} className="px-4 pb-5" />
                </details>
                <nav aria-label="In this post" className="max-lg:hidden">
                  <p className="font-bold">In this post</p>
                  <Contents items={links} className="mt-3 max-h-[80svh] overflow-y-auto [scrollbar-width:none]" />
                </nav>
              </>
            )}
          </aside>
          <div className="min-w-0">
            <article className="rb-prose rb-article text-[1.0625rem] sm:text-lg" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: body }} />

            {post.faqs.length > 0 && (
              <section id="faqs" className="mt-16 scroll-mt-8">
                <h2 className={`${display} text-4xl sm:text-5xl`}>Questions riders ask</h2>
                <div className="mt-6 grid gap-2">
                  {post.faqs.map((f) => (
                    <details key={f.q} className="group rounded-2xl bg-white">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-bold sm:px-5 [&::-webkit-details-marker]:hidden">
                        {f.q} <ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" />
                      </summary>
                      <p className="whitespace-pre-line px-4 pb-5 leading-relaxed text-[#1C2226]/85 sm:px-5">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {post.tags.length > 0 && (
              <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2 text-sm font-semibold">
                {post.tags.map((t) => (
                  <li key={t} className="rounded-full border border-[#1C2226]/25 px-3 py-1.5">{t}</li>
                ))}
              </ul>
            )}

            <section aria-label="About the author" className="mt-10 flex gap-4 border-t border-[#1C2226]/15 pt-8">
              <Face by={post.by} className="size-16" />
              <div>
                <p className="text-lg font-bold">{post.by.name}</p>
                {post.by.role && <p className="text-[#1C2226]/70">{post.by.role}</p>}
                {post.by.about && <p className="mt-2 max-w-prose leading-relaxed text-[#1C2226]/85">{post.by.about}</p>}
                <OpenEnquiry className="mt-4 rounded-full bg-[#1C2226] px-6 py-3 font-bold text-white hover:bg-black">Ask us about a ride</OpenEnquiry>
              </div>
            </section>
          </div>
        </div>

        {shown.length > 0 && (
          <section className="mt-20 sm:mt-28">
            <h2 className={`${display} text-4xl sm:text-6xl`}>Ride it with us</h2>
            <ul className={`rb-rail mt-8 grid gap-5 ${shown.length === 1 ? "" : shown.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
              {shown.map((t) => (
                <li key={t.slug}>
                  <Link href={t.href!} className={`group relative block overflow-hidden rounded-3xl bg-[#1C2226] text-white ${shown.length === 1 ? "aspect-[4/5] sm:aspect-[21/9]" : "aspect-[4/5]"}`}>
                    <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 45vw, 100vw" alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <span className={`${display} block text-3xl leading-none sm:text-4xl`}>{t.name}</span>
                      <span className="mt-2 block text-white/85">
                        {t.nights} nights, from <Price prices={t.prices} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {more.length > 0 && (
          <section className="mt-20 sm:mt-28">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={`${display} text-4xl sm:text-6xl`}>Keep reading</h2>
              <Link href="/blog" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-8">All articles</Link>
            </div>
            <ul className="rb-rail mt-8 grid gap-6 sm:grid-cols-3">
              {more.map((p) => (
                <li key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <span className="block aspect-[16/10] overflow-hidden rounded-2xl bg-[#1C2226]/10">{p.image && <Image src={p.image} width={900} height={675} sizes="(min-width: 640px) 33vw, 80vw" alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />}</span>
                    <span className="mt-3 block text-lg font-bold leading-snug group-hover:text-[#7B1E2A]">{p.title}</span>
                    <span className="mt-1.5 block text-sm text-[#1C2226]/70">{longDate(p.date)}, {p.minutes} min read</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}

function Face({ by, className }: { by: Post["by"]; className: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#EF7F1A] font-bold text-[#1C2226] ${className}`}>
      {by.photo ? <Image src={by.photo} width={48} height={48} alt="" className="size-full object-cover" /> : by.person ? initials(by.name) : <Image src="/brand/moto-icon.png" width={54} height={36} alt="" className="w-3/5" />}
    </span>
  );
}

function Contents({ items, className }: { items: { id: string; text: string }[]; className: string }) {
  return (
    <ol className={`grid gap-2.5 text-[15px] leading-snug ${className}`}>
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} className="text-[#1C2226]/75 hover:text-[#7B1E2A] hover:underline hover:underline-offset-4">
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
