"use client";

import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";

export function TourPicker({ tours, value, past }: { tours: { id: string; name: string }[]; value: string; past: boolean }) {
  const router = useRouter();
  return (
    <select
      aria-label="Tour"
      value={value}
      onChange={(e) => router.push(`/admin/departures?${new URLSearchParams({ ...(e.target.value && { tour: e.target.value }), ...(past && { when: "past" }) })}`)}
      className="rounded-full border border-[#1C2226]/15 bg-white px-4 py-2.5 text-[15px] font-semibold outline-none focus:ring-2 focus:ring-[#EF7F1A] max-sm:w-full"
    >
      <option value="">All tours</option>
      {tours.map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}
        </option>
      ))}
    </select>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-xl border border-[#1C2226]/20 bg-white px-4 py-2.5 text-sm font-bold hover:border-[#1C2226] print:hidden">
      <Printer className="size-4" /> Print list
    </button>
  );
}
