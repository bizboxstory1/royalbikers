import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import Link from "@/components/Link";
import { OpenEnquiry } from "@/components/design/Floating";
import { longDate, plain } from "@/lib/blog/schema";
import { hasLanguages, languageLinks } from "@/lib/i18n/paths";
import { getInfoPage } from "@/lib/pages/data";
import type { InfoPage as Page, PageSlug } from "@/lib/pages/schema";
import { SITE_URL as SITE } from "@/lib/site";
import { slugify } from "@/lib/tours/schema";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
type Item = { id: string; text: string };

export async function infoMetadata(slug: PageSlug): Promise<Metadata> {
  const p = await getInfoPage(slug).catch(() => null);
  if (!p) return { title: "Page not found | Royal Bikers" };
  const title = p.metaTitle || `${p.title} | Royal Bikers`;
  const description = p.metaDescription || p.intro || undefined;
  const url = `${SITE}/${slug}`;
  return { title: { absolute: title }, description, alternates: { canonical: url, languages: hasLanguages(`/${slug}`) ? languageLinks(SITE, `/${slug}`) : undefined }, openGraph: { title, description, url, siteName: "Royal Bikers", type: "website" } };
}

/** The FAQs and policy pages, written in Admin, Pages. */
export default function InfoPage({ slug }: { slug: PageSlug }) {
  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <Suspense fallback={<div className="min-h-[70svh] bg-[#1C2226]" />}>
        <Content slug={slug} />
      </Suspense>
    </div>
  );
}

async function Content({ slug }: { slug: PageSlug }) {
  const page = await getInfoPage(slug).catch(() => null);
  if (!page) notFound();
  // policies stay in English: a machine translation could change what they promise
  return hasLanguages(`/${slug}`) ? <Faqs page={page} /> : <div translate="no" lang="en"><Policy page={page} /></div>;
}

function Top({ page, dated }: { page: Page; dated?: boolean }) {
  return (
    <section className="bg-[#1C2226] pb-12 text-white sm:pb-16">
      <div className="h-20 sm:h-[5.5rem]" />
      <div className={`${wrap} pt-6 sm:pt-12`}>
        <h1 className={`${display} max-w-5xl text-balance text-[clamp(2rem,6vw,5rem)] leading-[0.95]`}>{page.title}</h1>
        {page.intro && <p className="mt-5 max-w-2xl text-lg leading-snug text-white/80">{page.intro}</p>}
        {dated && <p className="mt-5 text-white/65">Last updated {longDate(page.updated)}</p>}
      </div>
    </section>
  );
}

function Layout({ items, label, children }: { items: Item[]; label: string; children: React.ReactNode }) {
  const list = (className: string) => (
    <ol className={`grid gap-2.5 text-[15px] leading-snug ${className}`}>
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} className="text-[#1C2226]/75 hover:text-[#7B1E2A] hover:underline hover:underline-offset-4">{i.text}</a>
        </li>
      ))}
    </ol>
  );
  return (
    <main className={`${wrap} grid grid-cols-1 gap-8 py-8 sm:py-16 lg:grid-cols-[17rem_minmax(0,44rem)] lg:gap-20`}>
      <aside className="lg:sticky lg:top-8 lg:self-start">
        {items.length > 1 && (
          <>
            <details className="group rounded-2xl bg-white lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-bold [&::-webkit-details-marker]:hidden">
                {label} <ChevronDown className="size-5 transition group-open:rotate-180" />
              </summary>
              {list("px-4 pb-5")}
            </details>
            <nav aria-label={label} className="max-lg:hidden">
              <p className="font-bold">{label}</p>
              {list("mt-3 max-h-[80svh] overflow-y-auto [scrollbar-width:none]")}
            </nav>
          </>
        )}
      </aside>
      <div className="min-w-0 pb-8">{children}</div>
    </main>
  );
}

function Policy({ page }: { page: Page }) {
  const items: Item[] = [];
  const body = page.body.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = plain(inner);
    const base = slugify(text) || "part";
    let id = base;
    for (let n = 2; items.some((i) => i.id === id); n++) id = `${base}-${n}`;
    items.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return (
    <>
      <Top page={page} dated />
      <Layout items={items} label="On this page">
        <article className="rb-prose rb-article text-base sm:text-[1.0625rem]" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: body }} />
      </Layout>
    </>
  );
}

function Faqs({ page }: { page: Page }) {
  const groups = [...new Set(page.faqs.map((f) => f.group))].map((name) => ({ name, id: slugify(name) || "questions", faqs: page.faqs.filter((f) => f.group === name) }));
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Top page={page} />
      <Layout items={groups.filter((g) => g.name).map((g) => ({ id: g.id, text: g.name }))} label="Topics">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="mb-12 scroll-mt-8">
            {g.name && <h2 className={`${display} mb-5 text-3xl sm:text-4xl`}>{g.name}</h2>}
            <div className="grid gap-2">
              {g.faqs.map((f) => (
                <details key={f.q} className="group rounded-2xl bg-white">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-bold sm:px-5 [&::-webkit-details-marker]:hidden">
                    {f.q} <ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" />
                  </summary>
                  <p className="whitespace-pre-line px-4 pb-5 leading-relaxed text-[#1C2226]/85 sm:px-5">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <OpenEnquiry className="rounded-full bg-[#1C2226] px-7 py-3.5 font-bold text-white hover:bg-black">Ask us a question</OpenEnquiry>
        <nav aria-label="More help" className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-bold underline underline-offset-4">
          <Link href="/tours">See all tours</Link>
          <Link href="/availability">Check a date</Link>
          <Link href="/blog/royal-enfield-motorcycle-tours-india-from-uk">What a tour costs from the UK</Link>
        </nav>
      </Layout>
    </>
  );
}
