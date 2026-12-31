"use client";

import Image from "@/components/Image";
import Link from "@/components/Link";
import { useEffect, useState, type ReactNode } from "react";
import { CalendarCheck, MapPinned, Mountain, UserRound, BookOpen, Phone, X, Route } from "lucide-react";

export type MenuTheme = {
  /** overlay background + text colour classes */
  panel: string;
  /** font + size classes for the big link labels */
  link: string;
  /** classes for the icon tile */
  tile: string;
  /** classes for the small description under each link */
  note: string;
  /** classes for the moto icon image (e.g. "invert" on dark panels) */
  motoIcon?: string;
  /** colour class used on hover / for the close button */
  accent: string;
};

const items = (phone: string, motoIcon?: string): { label: string; note: string; icon: ReactNode; href?: string }[] => [
  {
    label: "Tours",
    href: "/tours",
    note: "Ladakh, Spiti, Nepal, Bhutan and more",
    icon: (
      <Image src="/brand/moto-icon.png" width={54} height={36} loading="eager" alt="" className={`h-5 w-auto sm:h-9 ${motoIcon ?? ""}`} />
    ),
  },
  { label: "Availability", href: "/availability", note: "Pick a tour and a date", icon: <CalendarCheck className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "Customise my tour", href: "/customise-my-tours", note: "Your route, on your dates", icon: <Route className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "Track my tour", href: "/track", note: "Follow the group live", icon: <MapPinned className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "My bookings", href: "/account", note: "Your tours and payments", icon: <UserRound className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "About us", href: "/about", note: "Riding since 2013", icon: <Mountain className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "Blog", href: "/blog", note: "Stories from the road", icon: <BookOpen className="size-5 sm:size-9" strokeWidth={1.5} /> },
  { label: "Contact", href: "/contact", note: phone, icon: <Phone className="size-5 sm:size-9" strokeWidth={1.5} /> },
];

export default function FullMenu({
  phone,
  theme,
  triggerClass,
  triggerLabel,
  triggerAria,
}: {
  phone: string;
  theme: MenuTheme;
  triggerClass: string;
  triggerLabel: ReactNode;
  triggerAria?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={triggerAria} aria-expanded={open} className={triggerClass}>
        {triggerLabel}
      </button>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        className={`fixed inset-0 z-50 flex flex-col transition-[clip-path] duration-500 ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none ${theme.panel} ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        {/* the logo and Close stay in place; only the links below them scroll */}
        <div className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-8 sm:py-6">
            <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-9 w-auto sm:h-12" />
            <button
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${theme.accent}`}
              tabIndex={open ? 0 : -1}
            >
              <X className="size-5" /> Close
            </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full max-w-7xl flex-col px-4 pb-4 pt-2 sm:px-8 sm:pb-6 sm:pt-0">
          <nav className="flex flex-1 flex-col sm:mt-2">
            <ul className="grid gap-x-10 max-sm:max-h-[36rem] max-sm:flex-1 max-sm:content-between sm:gap-y-2 md:grid-cols-2">
              {items(phone, theme.motoIcon).map((it, i) => (
                <li
                  key={it.label}
                  style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
                  className={`transition duration-500 motion-reduce:transition-none ${
                    open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                  }`}
                >
                  <Link
                    href={it.href ?? "#"}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-4 py-1.5 sm:gap-5 sm:py-3 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <span className={`grid size-10 shrink-0 place-items-center sm:size-20 ${theme.tile}`}>{it.icon}</span>
                    <span>
                      <span className={`block leading-none transition-colors ${theme.link}`}>{it.label}</span>
                      <span className={`mt-1 block text-sm sm:mt-2 ${theme.note}`}>{it.note}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={`mt-3 flex flex-wrap items-center justify-between gap-3 text-sm sm:mt-10 ${theme.note}`}>
            <span>Guided Royal Enfield tours in India, Nepal and Bhutan</span>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
