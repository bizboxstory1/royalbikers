import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, FileText } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { longDate } from "@/lib/blog/schema";
import { readInfoPage } from "@/lib/pages/data";
import { PAGES } from "@/lib/pages/schema";
import { display } from "../../ui";

export const metadata: Metadata = { title: "Pages" };

async function List() {
  await requireAdmin();
  const pages = await Promise.all(PAGES.map(async (p) => ({ ...p, saved: await readInfoPage(p.slug) })));
  return (
    <ul className="mt-6 grid gap-3">
      {pages.map((p) => (
        <li key={p.slug}>
          <Link href={`/admin/pages/${p.slug}`} className="flex items-center gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:p-5">
            <FileText className="size-6 shrink-0 text-[#1C2226]/55" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold">{p.name}</span>
              <span className="block text-[#1C2226]/65">{p.saved ? `${p.kind === "faqs" ? `${p.saved.faqs.length} questions, updated` : "Updated"} ${longDate(p.saved.updated)}` : "Nothing written yet"}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-[#1C2226]/45" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <div className="max-w-3xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Pages</h1>
      <p className="mt-2 text-[#1C2226]/65">About, FAQs and policies. Policies are shown in English in every language.</p>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List />
      </Suspense>
    </div>
  );
}
