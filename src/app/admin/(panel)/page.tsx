import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { sections } from "../sections";
import { display } from "../ui";
import Status from "../Status";

export const metadata: Metadata = { title: "Dashboard" };

export default function Dashboard() {
  return (
    <div className="max-w-6xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Dashboard</h1>
      <p className="mt-2 text-[#1C2226]/65">Manage tours, dates, bookings and everything else on the website from here.</p>

      <h2 className="mt-7 sm:mt-10 text-sm font-bold text-[#1C2226]/55">System</h2>
      <div className="mt-3">
        <Suspense fallback={<div className="h-[84px] animate-pulse rounded-2xl bg-white/60" />}>
          <Status />
        </Suspense>
      </div>

      <h2 className="mt-7 sm:mt-10 text-sm font-bold text-[#1C2226]/55">Manage</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {sections.slice(1).map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="group flex h-full flex-col rounded-2xl bg-white p-4 sm:p-5 transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(28,34,38,.1)]">
              <span className="flex items-center justify-between">
                <span className={`${display} text-2xl sm:text-3xl`}>{s.label}</span>
                <ArrowUpRight className="size-5 text-[#1C2226]/30 transition group-hover:text-[#EF7F1A]" />
              </span>
              <span className="mt-1 text-sm text-[#1C2226]/65">{s.about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
