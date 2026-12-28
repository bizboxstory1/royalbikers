import Image from "@/components/Image";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, Inbox, LogOut } from "lucide-react";
import Nav from "../AdminNav";
import MobileMenu from "../MobileMenu";
import NewCount from "../NewCount";
import { logout } from "../actions";

const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-white/70 transition hover:bg-white/10 hover:text-white";

/** The same menu in the desktop sidebar and the slide-in menu on phones. */
function Sidebar() {
  return (
    <>
      <Link href="/admin" className="block self-start px-3 pb-6 pt-2">
        <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers admin" className="h-10 w-auto" />
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Suspense>
          <Nav newEnquiries={<Suspense><NewCount /></Suspense>} />
        </Suspense>
      </div>
      <div className="mt-4 grid gap-1 border-t border-white/10 pt-4">
        <a href="/" target="_blank" className={item}>
          <ExternalLink className="size-5" strokeWidth={1.75} /> View website
        </a>
        <form action={logout}>
          <button className={item}>
            <LogOut className="size-5" strokeWidth={1.75} /> Sign out
          </button>
        </form>
      </div>
    </>
  );
}

export default function AdminPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr] print:block">
      <aside className="sticky top-0 hidden h-screen flex-col bg-[#1C2226] p-4 text-white lg:flex print:hidden">
        <Sidebar />
      </aside>

      {/* phones and tablets; the tour editor's own bar sticks right under this one (top-14) */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-[#1C2226] px-4 text-white sm:px-8 lg:hidden print:hidden">
        <Suspense>
          <MobileMenu>
            <Sidebar />
          </MobileMenu>
        </Suspense>
        <Link href="/admin">
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers admin" className="h-7 w-auto" />
        </Link>
        <Link href="/admin/enquiries" aria-label="Enquiries" className="-mr-2 ml-auto flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2 transition hover:bg-white/10">
          <Inbox className="size-5" strokeWidth={1.75} />
          <Suspense><NewCount /></Suspense>
        </Link>
      </header>

      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
