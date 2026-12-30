import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageNumbers } from "@/app/admin/Pager";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { getPostCards } from "@/lib/blog/data";
import { longDate } from "@/lib/blog/schema";
import { languageLinks } from "@/lib/i18n/paths";
import { SITE_URL as SITE } from "@/lib/site";
import { slugify } from "@/lib/tours/schema";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
/** One large post and two full rows of three. */
const PER_PAGE = 7;

export type ListParams = { cat?: string; page?: string };
const address = (cat: string, page = 1) => `/blog${cat ? `/category/${cat}` : ""}${page > 1 ? `/page/${page}` : ""}`;

/** The posts for one address, or null when there is no such page. */
async function load({ cat = "", page: raw = "1" }: ListParams) {
  const all = await getPostCards();
  const cats = [...new Set(all.map((p) => p.category).filter(Boolean))].sort().map((name) => ({ name, slug: slugify(name) }));
  const current = cats.find((c) => c.slug === cat);
  const page = /^[1-9]\d{0,3}$/.test(raw) ? Number(raw) : 0;
  const list = current ? all.filter((p) => p.category === current.name) : all;
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if ((cat && !current) || page < 1 || page > pages) return null;
  return { cats, cat: current, page, pages, posts: list.slice((page - 1) * PER_PAGE, page * PER_PAGE) };
}

/** Every category and page there is, so they are all built ahead of time. */
export async function listAddresses() {
  const all = await getPostCards().catch(() => []);
  const count = new Map<string, number>([["", all.length]]);
  for (const p of all) if (p.category) count.set(slugify(p.category), (count.get(slugify(p.category)) ?? 0) + 1);
  return [...count].flatMap(([cat, n]) => Array.from({ length: Math.max(1, Math.ceil(n / PER_PAGE)) }, (_, i) => ({ cat, page: i + 1 })));
}

export async function blogMetadata(params: ListParams): Promise<Metadata> {
  const d = await load(params).catch(() => null);
  if (!d) return { title: "Page not found | Royal Bikers" };
  const n = d.page > 1 ? `, Page ${d.page}` : "";
  const title = d.cat ? `${d.cat.name}: Motorcycle Touring Blog${n} | Royal Bikers` : `Motorcycle Touring Blog: India, Nepal and Bhutan${n} | Royal Bikers`;
  const description = "Ride guides, costs, best months and stories from the road for Royal Enfield tours in India, Nepal and Bhutan.";
  const path = address(d.cat?.slug ?? "", d.page);
  return { title: { absolute: title }, description, alternates: { canonical: SITE + path, languages: languageLinks(SITE, path) }, openGraph: { type: "website", url: SITE + path, title, description, siteName: "Royal Bikers" } };
}

export default function BlogIndex({ params }: { params: Promise<ListParams> }) {
  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <section className="bg-[#1C2226] pb-12 text-white sm:pb-16">
        <div className="h-20 sm:h-[5.5rem]" />
        <div className={`${wrap} pt-6 sm:pt-12`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/75">
            <Link href="/design/home" className="hover:text-white">Home</Link>
            <ChevronRight className="size-3.5" />
            <Link href="/blog" className="hover:text-white">Blog</Link>
          </nav>
          <h1 className={`${display} text-[clamp(2.9rem,7vw,6rem)] leading-[0.88]`}>Before you ride</h1>
          <p className="mt-4 max-w-xl text-lg leading-snug text-white/80">What it costs, when to go, and what the roads are really like. Written for riders planning India, Nepal and Bhutan.</p>
        </div>
      </section>
      <main id="posts" className={`${wrap} py-10 sm:py-16`}>
        <Suspense fallback={<div className="min-h-screen" />}>
          <Posts params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Posts({ params }: { params: Promise<ListParams> }) {
  const d = await load(await params);
  if (!d) notFound();
  const { cats, cat, page, pages, posts } = d;
  const slug = cat?.slug ?? "";
  const to = (n: number) => `${address(slug, n)}#posts`;
  const step = "flex h-12 items-center gap-1 rounded-full px-4 font-bold hover:bg-white";
  return (
    <>
      {cats.length > 1 && (
        <nav aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
          {[{ name: "All posts", slug: "" }, ...cats].map((c) => (
            <Link key={c.slug} href={address(c.slug)} scroll={false} aria-current={slug === c.slug ? "page" : undefined} className={`rounded-full border px-4 py-2 font-semibold transition ${slug === c.slug ? "border-[#1C2226] bg-[#1C2226] text-white" : "border-[#1C2226]/30 hover:border-[#1C2226]"}`}>
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      {!posts.length && <p className="py-16 text-center text-lg">The first ride guides are being written. Check back soon.</p>}
      <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <li key={p.id} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : ""}>
            <Link href={`/blog/${p.slug}`} className={`group grid grid-cols-1 gap-4 ${i === 0 ? "lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-10" : ""}`}>
              <span className={`block overflow-hidden rounded-2xl bg-[#1C2226]/10 ${i === 0 ? "aspect-[16/10] lg:aspect-[16/8] lg:rounded-3xl" : "aspect-[16/10]"}`}>{p.image && <Image src={p.image} width={900} height={675} sizes={i === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 640px) 33vw, 100vw"} alt={p.alt} loading={i ? "lazy" : "eager"} className="size-full object-cover transition duration-700 group-hover:scale-105" />}</span>
              <span className="block">
                <span className={`block group-hover:text-[#7B1E2A] ${i === 0 ? `${display} text-4xl leading-[0.98] sm:text-5xl` : "text-xl font-bold leading-snug"}`}>{p.title}</span>
                <span className={`mt-3 text-[#1C2226]/80 ${i === 0 ? "line-clamp-4 text-lg leading-snug" : "line-clamp-2"}`}>{p.excerpt}</span>
                <span className="mt-3 block text-sm text-[#1C2226]/70">{longDate(p.date)}, {p.minutes} min read</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Blog pages" className="mt-14 flex flex-wrap items-center justify-center gap-1.5">
          {page > 1 && <Link href={to(page - 1)} className={step}><ChevronLeft className="size-5" /> <span>Newer posts</span></Link>}
          {pageNumbers(page, pages).map((n, i) =>
            n ? (
              <Link key={n} href={to(n)} aria-current={n === page ? "page" : undefined} className={`grid size-12 place-items-center rounded-full font-bold tabular-nums ${n === page ? "bg-[#1C2226] text-white" : "hover:bg-white"}`}>{n}</Link>
            ) : (
              <span key={`gap${i}`} className="px-1 text-[#1C2226]/50">…</span>
            ),
          )}
          {page < pages && <Link href={to(page + 1)} className={step}><span>Older posts</span> <ChevronRight className="size-5" /></Link>}
        </nav>
      )}
    </>
  );
}
