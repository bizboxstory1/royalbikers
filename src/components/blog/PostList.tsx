"use client";

import Image from "@/components/Image";
import { useState } from "react";
import Link from "@/components/Link";
import { longDate, type PostCard } from "@/lib/blog/schema";

/** All posts, newest first, with category buttons. */
export default function PostList({ posts, display }: { posts: PostCard[]; display: string }) {
  const [cat, setCat] = useState("");
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))].sort();
  const list = cat ? posts.filter((p) => p.category === cat) : posts;
  return (
    <>
      {cats.length > 1 && (
        <div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
          {["", ...cats].map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-2 font-semibold transition ${cat === c ? "border-[#1C2226] bg-[#1C2226] text-white" : "border-[#1C2226]/30 hover:border-[#1C2226]"}`}>
              {c || "All posts"}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <li key={p.id} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : ""}>
            <Link href={`/blog/${p.slug}`} className={`group grid grid-cols-1 gap-4 ${i === 0 ? "lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-10" : ""}`}>
              <span className={`block overflow-hidden rounded-2xl bg-[#1C2226]/10 ${i === 0 ? "aspect-[16/10] lg:aspect-[16/8] lg:rounded-3xl" : "aspect-[16/10]"}`}>{p.image && <Image src={p.image} width={900} height={675} sizes={i === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 640px) 33vw, 100vw"} alt={p.alt} loading={i > 2 ? "lazy" : "eager"} className="size-full object-cover transition duration-700 group-hover:scale-105" />}</span>
              <span className="block">
                <span className={`block group-hover:text-[#7B1E2A] ${i === 0 ? `${display} text-4xl leading-[0.98] sm:text-5xl` : "text-xl font-bold leading-snug"}`}>{p.title}</span>
                <span className={`mt-3 text-[#1C2226]/80 ${i === 0 ? "line-clamp-4 text-lg leading-snug" : "line-clamp-2"}`}>{p.excerpt}</span>
                <span className="mt-3 block text-sm text-[#1C2226]/70">{longDate(p.date)}, {p.minutes} min read</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
