import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import PostBody from "@/components/blog/PostBody";
import { getPostCards, getPublishedPost } from "@/lib/blog/data";
import { metaDescription, metaTitle } from "@/lib/blog/schema";
import { SITE_URL as SITE } from "@/lib/site";
import { languageLinks } from "@/lib/i18n/paths";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPostCards().catch(() => []);
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPublishedPost((await params).slug).catch(() => null);
  if (!found || !("post" in found)) return { title: "Post not found | Royal Bikers" };
  const p = found.post;
  const title = metaTitle(p);
  const description = metaDescription(p);
  const url = p.seo.canonical || `${SITE}/blog/${p.slug}`;
  const img = p.seo.ogImage?.url ?? p.cover?.url;
  return {
    title: { absolute: title },
    description,
    keywords: [...new Set([p.seo.focusKeyword, ...p.seo.keywords].filter(Boolean))],
    authors: [{ name: p.by.name }],
    alternates: { canonical: url, languages: p.seo.canonical ? undefined : languageLinks(SITE, `/blog/${p.slug}`) },
    robots: p.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "Royal Bikers",
      publishedTime: p.date,
      modifiedTime: p.updatedAt,
      authors: [p.by.name],
      tags: p.tags,
      images: img ? [{ url: img.replace("/upload/", "/upload/f_jpg,q_auto,c_fill,w_1200,h_630/"), width: 1200, height: 630, alt: p.title }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function PostPage({ params }: Props) {
  return (
    <div className={`min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <Suspense fallback={<div className="min-h-[70svh] bg-[#1C2226] px-4 pt-36 sm:px-8 sm:pt-44"><div className="mx-auto max-w-[86rem] animate-pulse motion-reduce:animate-none"><div className="h-14 max-w-3xl rounded-2xl bg-white/10" /><div className="mt-3 h-14 max-w-xl rounded-2xl bg-white/10" /><div className="mt-6 h-6 max-w-lg rounded-full bg-white/10" /></div></div>}>
        <PostContent params={params} />
      </Suspense>
    </div>
  );
}

async function PostContent({ params }: Props) {
  const found = await getPublishedPost((await params).slug).catch(() => null);
  if (!found) notFound();
  if ("moved" in found) permanentRedirect(`/blog/${found.moved}`);
  return <PostBody post={found.post} />;
}
