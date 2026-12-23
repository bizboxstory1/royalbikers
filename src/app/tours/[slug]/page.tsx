/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Saira } from "next/font/google";
import TourBody from "@/components/tour/TourBody";
import { getPublishedTour, listPublishedSlugs } from "@/lib/tours/data";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://royalbikers.com";

const cld = (url: string, t: string) => (url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/${t}/`) : url);
const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export async function generateStaticParams() {
  const slugs = await listPublishedSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getPublishedTour(slug).catch(() => null);
  if (!t) return { title: "Tour not found | Royal Bikers" };
  const title = t.seo.metaTitle || `${t.title} | Royal Bikers`;
  const description = t.seo.metaDescription || t.summary || strip(t.overview).slice(0, 158);
  const img = t.seo.ogImage?.url ?? t.hero?.url;
  const url = t.seo.canonical || `${SITE}/tours/${t.slug}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: t.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", url, title, description, siteName: "Royal Bikers", images: img ? [{ url: cld(img, "f_jpg,q_auto,c_fill,w_1200,h_630"), width: 1200, height: 630, alt: t.title }] : undefined },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* The page shell shows at once; the tour itself streams in, so links between tours stay instant. */
export default function TourPage({ params }: PageProps<"/tours/[slug]">) {
  return (
    <div id="top" className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <Suspense fallback={<HeroSkeleton />}>
        <Tour params={params} />
      </Suspense>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <section className="flex min-h-[88svh] flex-col bg-[#1C2226]">
      <div className={`${wrap} py-5`}>
        <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
      </div>
      <div className={`${wrap} mt-auto pb-12`}>
        <div className="h-20 max-w-3xl animate-pulse rounded-2xl bg-white/10" />
        <div className="mt-5 h-6 max-w-xl animate-pulse rounded-full bg-white/10" />
      </div>
    </section>
  );
}

async function Tour({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getPublishedTour(slug).catch(() => null);
  if (!t) notFound();
  return <TourBody t={t} />;
}
