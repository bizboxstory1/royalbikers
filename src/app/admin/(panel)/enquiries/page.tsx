import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MailWarning, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { emailReady, teamEmails } from "@/lib/email";
import { listEnquiries } from "@/lib/enquiries/data";
import { ENQUIRY_STATUS, isEnquiryStatus } from "@/lib/enquiries/schema";
import { display } from "../../ui";
import EnquiryCard from "./EnquiryCard";

export const metadata: Metadata = { title: "Enquiries" };

// India time, whatever the server's own clock is set to
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Inbox({ searchParams }: { searchParams: PageProps<"/admin/enquiries">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = isEnquiryStatus(one(sp.status)) ? one(sp.status) : "all";
  const q = one(sp.q);
  const { items, total, pages, page, counts } = await listEnquiries({ status, q, page: Number.parseInt(one(sp.page), 10) || 1 });
  const all = Object.entries(counts).reduce((n, [k, v]) => (k === "spam" ? n : n + (v ?? 0)), 0);

  const href = (to: { status?: string; page?: number }) => {
    const p = new URLSearchParams();
    const s = to.status ?? status;
    if (s !== "all") p.set("status", s);
    if (q) p.set("q", q);
    if (to.page && to.page > 1) p.set("page", String(to.page));
    return `/admin/enquiries${p.size ? `?${p}` : ""}`;
  };
  const tabs = [{ key: "all", label: "All", n: all }, ...ENQUIRY_STATUS.map((s) => ({ key: s.key as string, label: s.label, n: counts[s.key] ?? 0 }))];

  return (
    <>
      {!(emailReady() && teamEmails().length) && (
        <p className="mb-5 flex items-start gap-3 rounded-2xl bg-[#F4B223]/20 p-4 text-[15px]">
          <MailWarning className="mt-0.5 size-5 shrink-0" />
          <span>
            <strong>Email alerts are off.</strong> Enquiries are saved here, but nobody gets an email yet. Add the SMTP details and ENQUIRY_EMAIL to turn them on.
          </span>
        </p>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by status" className="flex gap-1.5 max-sm:-mx-4 max-sm:w-screen max-sm:overflow-x-auto max-sm:px-4 max-sm:[scrollbar-width:none] sm:flex-wrap">
          {tabs.map((t) => (
            <Link key={t.key} href={href({ status: t.key })} aria-current={status === t.key ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition ${status === t.key ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>
              {t.label} <span className="tabular-nums opacity-60">{t.n}</span>
            </Link>
          ))}
        </nav>
        <form action="/admin/enquiries" className="relative max-sm:w-full">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#1C2226]/45" />
          <input key={q} type="search" name="q" defaultValue={q} maxLength={80} aria-label="Search enquiries" placeholder="Name, email, phone or tour" className="w-full rounded-full border border-[#1C2226]/15 bg-white py-2.5 pl-10 pr-4 text-[15px] outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A] sm:w-72" />
        </form>
      </div>

      {items.length ? (
        <ul className="grid gap-3">
          {items.map((i) => (
            <EnquiryCard key={i.id} q={i} received={when(i.createdAt)} />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
          <p className="text-lg font-bold">{q ? `Nothing matches "${q}"` : "No enquiries here"}</p>
          <p className="mt-1 text-[#1C2226]/60">{q ? "Try a shorter search or another status." : "New messages from the website form will show up on this page."}</p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm font-bold">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="rounded-xl bg-white px-4 py-2.5 hover:bg-[#1C2226]/10">Newer</Link> : <span />}
          <span className="font-normal text-[#1C2226]/60">
            Page {page} of {pages}, {total} enquiries
          </span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="rounded-xl bg-white px-4 py-2.5 hover:bg-[#1C2226]/10">Older</Link> : <span />}
        </nav>
      )}
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/admin/enquiries">) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Enquiries</h1>
      <p className="mb-5 mt-2 sm:mb-8 text-[#1C2226]/65">Messages from the website form, newest first.</p>
      <Suspense fallback={<div className="grid gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#1C2226]/5" />)}</div>}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
