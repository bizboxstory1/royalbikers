/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Saira } from "next/font/google";
import { ChevronRight } from "lucide-react";
import PostList from "@/components/blog/PostList";
import { SiteFooter } from "@/components/design/Brand";
import SiteMenu from "@/components/design/SiteMenu";
import { getPostCards } from "@/lib/blog/data";
import { withSamples } from "@/lib/tours/cards";
import { getTourCards } from "@/lib/tours/data";
import { SITE_URL as SITE } from "@/lib/site";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

const title = "Motorcycle Touring Blog: India, Nepal and Bhutan | Royal Bikers";
const description = "Ride guides, costs, best months and stories from the road for Royal Enfield tours in India, Nepal and Bhutan.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/blog` },
  openGraph: { type: "website", url: `${SITE}/blog`, title, description, siteName: "Royal Bikers" },
};

export default async function BlogPage() {
  const [posts, { tours }] = await Promise.all([getPostCards(), getTourCards()]);
  return (
    <div className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <section className="bg-[#1C2226] pb-12 text-white sm:pb-16">
        <header className={`${wrap} relative z-40 flex items-center justify-between gap-6 py-5`}>
          <a href="/design/home">
            <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          </a>
          <SiteMenu />
        </header>
        <div className={`${wrap} pt-6 sm:pt-12`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/75">
            <a href="/design/home" className="hover:text-white">Home</a>
            <ChevronRight className="size-3.5" />
            <span aria-current="page">Blog</span>
          </nav>
          <h1 className={`${display} text-[clamp(2.9rem,7vw,6rem)] leading-[0.88]`}>Before you ride</h1>
          <p className="mt-4 max-w-xl text-lg leading-snug text-white/80">What it costs, when to go, and what the roads are really like. Written for riders planning India, Nepal and Bhutan.</p>
        </div>
      </section>
      <main className={`${wrap} py-10 sm:py-16`}>
        {posts.length ? <PostList posts={posts} display={display} /> : <p className="py-16 text-center text-lg">The first ride guides are being written. Check back soon.</p>}
      </main>
      <SiteFooter font={display} tours={withSamples(tours)} />
    </div>
  );
}
