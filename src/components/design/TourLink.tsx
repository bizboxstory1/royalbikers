"use client";

import Link from "@/components/Link";
import type { ReactNode } from "react";
import { openEnquiry } from "./Floating";

/** Opens the tour's page. A tour without a page yet opens the enquiry form for that tour instead. */
export default function TourLink({ tour, hash = "", className, children }: { tour: { slug: string; name: string; href?: string | null }; hash?: string; className?: string; children: ReactNode }) {
  if (tour.href)
    return (
      <Link href={tour.href + hash} className={className}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={() => openEnquiry({ tour: tour.slug, title: tour.name })} className={`text-left ${className ?? ""}`}>
      {children}
    </button>
  );
}
