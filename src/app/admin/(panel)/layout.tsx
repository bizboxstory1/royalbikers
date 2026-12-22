/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import Nav from "../AdminNav";
import NewCount from "../NewCount";
import { logout } from "../actions";

function SignOut({ compact }: { compact?: boolean }) {
  return (
    <form action={logout}>
      <button className={`flex items-center gap-2 rounded-xl font-semibold text-white/70 transition hover:bg-white/10 hover:text-white ${compact ? "p-2.5" : "w-full px-3 py-2.5"}`}>
        <LogOut className="size-5" strokeWidth={1.75} />
        <span className={compact ? "sr-only" : ""}>Sign out</span>
      </button>
    </form>
  );
}

export default function AdminPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-[#1C2226] p-4 text-white lg:flex">
        <Link href="/admin" className="block px-3 pb-6 pt-2">
          <img src="/brand/logo.png" alt="Royal Bikers admin" className="h-10 w-auto" />
        </Link>
        <div className="flex-1 overflow-y-auto">
          <Suspense><Nav variant="side" newEnquiries={<Suspense><NewCount /></Suspense>} /></Suspense>
        </div>
        <div className="mt-4 grid gap-1 border-t border-white/10 pt-4">
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-white/70 transition hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-5" strokeWidth={1.75} /> View website
          </a>
          <SignOut />
        </div>
      </aside>

      {/* phone header */}
      <header className="sticky top-0 z-20 bg-[#1C2226] px-4 pt-3 text-white lg:hidden">
        <div className="flex items-center justify-between pb-3">
          <Link href="/admin">
            <img src="/brand/logo.png" alt="Royal Bikers admin" className="h-8 w-auto" />
          </Link>
          <SignOut compact />
        </div>
        <Suspense><Nav variant="top" newEnquiries={<Suspense><NewCount /></Suspense>} /></Suspense>
      </header>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
