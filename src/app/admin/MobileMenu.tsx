"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

/** Phone and tablet menu: a native dialog, so focus stays inside and Escape closes it. */
export default function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const lock = (on: boolean) => document.documentElement.style.setProperty("overflow", on ? "hidden" : "");

  useEffect(() => ref.current?.close(), [path]);
  useEffect(() => {
    // turning a tablet can switch to the desktop sidebar while the menu is open
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => wide.matches && ref.current?.close();
    wide.addEventListener("change", close);
    return () => {
      wide.removeEventListener("change", close);
      lock(false);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => {
          ref.current?.showModal();
          lock(true);
        }}
        className="-ml-2 grid size-11 place-items-center rounded-xl transition hover:bg-white/10"
      >
        <Menu className="size-6" />
      </button>
      <dialog
        ref={ref}
        aria-label="Admin menu"
        onClose={() => lock(false)}
        onClick={(e) => {
          // the backdrop, or a link to the page that is already open
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) e.currentTarget.close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(18rem,85vw)] max-w-none -translate-x-full bg-[#1C2226] text-white shadow-2xl transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-[#1C2226]/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:translate-x-0 open:backdrop:bg-[#1C2226]/60 starting:open:-translate-x-full starting:open:backdrop:bg-[#1C2226]/0 motion-reduce:transition-none"
      >
        <div className="relative flex h-full flex-col p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" aria-label="Close menu" onClick={() => ref.current?.close()} className="absolute right-3 top-4 grid size-11 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white">
            <X className="size-6" />
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
