"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { inputCls } from "../tours/editor/fields";

export default function DatePicker({ tours, value }: { tours: { name: string; dates: { id: string; label: string }[] }[]; value: string }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <label className="block max-w-xl">
      <span className="mb-1.5 block font-bold">Pick a tour and date</span>
      <select className={inputCls} value={value} disabled={busy} onChange={(e) => start(() => router.push(`/admin/tracking?date=${e.target.value}`, { scroll: false }))}>
        <option value="" disabled>Choose one</option>
        {tours.map((t) => (
          <optgroup key={t.name} label={t.name}>
            {t.dates.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
