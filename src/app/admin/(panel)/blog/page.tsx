import Image from "@/components/Image";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListPosts } from "@/lib/blog/data";
import { longDate } from "@/lib/blog/schema";
import Pager from "../../Pager";
import { display } from "../../ui";

export const metadata: Metadata = { title: "Blog" };

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className={`${display} text-4xl sm:text-6xl`}>Blog</h1>
          <p className="mt-1 text-[#1C2226]/65">Ride guides and stories. Newest first.</p>
        </div>
        <Link href="/admin/blog/new" className="flex shrink-0 items-center gap-2 rounded-xl bg-[#EF7F1A] px-4 py-3 text-sm font-bold sm:px-5">
          <Plus className="size-4" /> New post
        </Link>
      </div>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function List({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q);
  const status = ["published", "draft"].includes(one(sp.status)) ? one(sp.status) : "";
  const { items: posts, published, drafts, page, pages } = await adminListPosts({ status, q, page: Number.parseInt(one(sp.page), 10) || 1 });
  const href = (s: string, n = 1) => {
    const u = new URLSearchParams({ ...(s && { status: s }), ...(q && { q }), ...(n > 1 && { page: String(n) }) });
    return `/admin/blog${u.size ? `?${u}` : ""}`;
  };
  if (!published && !drafts && !q)
    return (
      <div className="mt-6 rounded-2xl border-2 border-dashed border-[#1C2226]/15 p-10 text-center">
        <p className="font-bold">No posts yet</p>
        <p className="mt-1 text-[#1C2226]/65">Write the first one. It stays a draft until you publish it.</p>
      </div>
    );
  return (
    <>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Filter by status" className="flex gap-1.5">
        {[["", "All", published + drafts], ["published", "Published", published], ["draft", "Drafts", drafts]].map(([key, label, n]) => (
          <Link key={key} href={href(String(key))} aria-current={status === key ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition ${status === key ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>
            {label} <span className="tabular-nums opacity-70">{n}</span>
          </Link>
        ))}
      </nav>
      <form action="/admin/blog" className="relative max-sm:w-full">
        {status && <input type="hidden" name="status" value={status} />}
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#1C2226]/45" />
        <input key={q} type="search" name="q" defaultValue={q} maxLength={80} aria-label="Search posts" placeholder="Title, category or tag" className="w-full rounded-full border border-[#1C2226]/15 bg-white py-2.5 pl-10 pr-4 text-[15px] outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A] sm:w-72" />
      </form>
    </div>
    {!posts.length && <p className="mt-5 rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center font-bold">{q ? `Nothing matches "${q}"` : "No posts here"}</p>}
    <ul className="mt-5 grid grid-cols-1 gap-2.5">
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-[#1C2226]/10 bg-white p-2.5 transition hover:border-[#1C2226]/35 sm:gap-5 sm:p-3">
            <span className="grid h-20 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#1C2226]/8 sm:w-32">{p.image ? <Image src={p.image} width={900} height={675} sizes="128px" alt="" className="size-full object-cover" /> : <BookOpen className="size-6 text-[#1C2226]/40" />}</span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-3 font-bold leading-snug sm:text-lg">{p.title}</span>
              <span className="mt-1 block text-sm text-[#1C2226]/65">
                {longDate(p.date)} by {p.by}
                {p.status === "draft" && <b className="text-[#1C2226] sm:hidden"> (Draft)</b>}
              </span>
            </span>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold max-sm:hidden ${p.status === "published" ? "bg-[#1E3B34] text-white" : "bg-[#1C2226]/10"}`}>{p.status === "published" ? "Published" : "Draft"}</span>
          </Link>
        </li>
      ))}
    </ul>
    <Pager page={page} pages={pages} href={(n) => href(status, n)} />
    </>
  );
}
