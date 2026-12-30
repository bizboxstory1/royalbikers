import Link from "@/components/Link";
import { UserRound } from "lucide-react";
import Image from "@/components/Image";
import { withSamples } from "@/lib/tours/cards";
import { getTourCards } from "@/lib/tours/data";
import { SiteFooter } from "./Brand";
import SiteMenu from "./SiteMenu";

const nav = [["Tours", "/tours"], ["Dates", "/availability"], ["Track my tour", "/track"], ["About", "/about"], ["Blog", "/blog"], ["Contact", "/contact"]];

/** Lies over the top of the page's dark opening section. Each page leaves room for it with `headerRoom`. */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-[45] text-white">
      <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-6 px-4 py-5 sm:px-8">
        <Link href="/design/home">
          <Image src="/brand/logo.png" alt="Royal Bikers" width={135} height={48} loading="eager" className="h-10 w-auto sm:h-12" />
        </Link>
        <nav className="hidden items-center gap-7 font-semibold lg:flex" aria-label="Main">
          {nav.map(([name, href]) => (
            <Link key={name} href={href} className="hover:text-[#F4B223]">
              {name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/account" aria-label="My bookings" title="My bookings" className="hidden size-10 place-items-center rounded-full border border-white/40 hover:border-[#F4B223] hover:text-[#F4B223] sm:grid">
            <UserRound className="size-5" />
          </Link>
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}

export async function MainFooter() {
  const { tours } = await getTourCards();
  return <SiteFooter font="italic font-extrabold [font-stretch:62%] tracking-[-0.01em]" tours={withSamples(tours)} />;
}
