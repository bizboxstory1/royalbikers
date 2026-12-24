"use client";

import Image from "@/components/Image";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

function Icon({ icon, className }: { icon: (typeof sections)[number]["icon"]; className: string }) {
  if (icon === "moto") {
    return <Image src="/brand/moto-icon.png" width={54} height={36} alt="" className={`${className} object-contain invert`} />;
  }
  const I = icon;
  return <I className={className} strokeWidth={1.75} />;
}

/** Links in the admin sidebar. */
export default function Nav({ newEnquiries }: { newEnquiries?: ReactNode }) {
  const path = usePathname();
  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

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
