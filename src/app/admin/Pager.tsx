import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** First, last and the pages around the current one. 0 is a gap. */
export function pageNumbers(page: number, pages: number) {
  const show = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return show.flatMap((n, i) => (i && n - show[i - 1] > 1 ? (n - show[i - 1] === 2 ? [n - 1, n] : [0, n]) : [n]));
}

/** Under every long list in the admin. */
export default function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  const box = "grid h-11 min-w-11 place-items-center rounded-xl px-2 text-sm font-bold tabular-nums";
  return (
    <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link href={href(page - 1)} aria-label="Previous page" className={`${box} bg-white hover:bg-[#1C2226]/10`}><ChevronLeft className="size-5" /></Link>}
      {pageNumbers(page, pages).map((n, i) =>
        n ? (
          <Link key={n} href={href(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className={`${box} ${n === page ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>{n}</Link>
        ) : (
          <span key={`gap${i}`} className="px-1 text-[#1C2226]/50">…</span>
        ),
      )}
      {page < pages && <Link href={href(page + 1)} aria-label="Next page" className={`${box} bg-white hover:bg-[#1C2226]/10`}><ChevronRight className="size-5" /></Link>}
    </nav>
  );
}
