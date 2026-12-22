"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

function Icon({ icon, className }: { icon: (typeof sections)[number]["icon"]; className: string }) {
  if (icon === "moto") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/brand/moto-icon.png" alt="" className={`${className} object-contain invert`} />;
  }
  const I = icon;
  return <I className={className} strokeWidth={1.75} />;
}

/** Sidebar links on desktop, a swipeable row of chips on phones. */
export default function Nav({ variant, newEnquiries }: { variant: "side" | "top"; newEnquiries?: ReactNode }) {
  const path = usePathname();
  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  if (variant === "top") {
    return (
      <nav aria-label="Admin" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            aria-current={isActive(s.href) ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ${
              isActive(s.href) ? "bg-[#EF7F1A] text-[#1C2226]" : "bg-white/10 text-white/80"
            }`}
          >
            <Icon icon={s.icon} className={`size-4 ${s.icon === "moto" && isActive(s.href) ? "!invert-0" : ""}`} />
            {s.label}
            {s.href === "/admin/enquiries" && newEnquiries}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin">
      <ul className="grid gap-1">
        {sections.map((s) => {
          const on = isActive(s.href);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition ${
                  on ? "bg-[#EF7F1A] text-[#1C2226]" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon icon={s.icon} className={`size-5 ${s.icon === "moto" && on ? "!invert-0" : ""}`} />
                {s.label}
                {s.href === "/admin/enquiries" && newEnquiries}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
