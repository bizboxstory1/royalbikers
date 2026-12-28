"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { TourOption } from "@/lib/departures/data";
import type { DepartureInput } from "@/lib/tours/schema";
import { Card, Field, Num, Select, Text, inputCls } from "../tours/editor/fields";
import { deleteDeparture, saveDeparture } from "./actions";

const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
export type FormValues = Pick<DepartureInput, "startDate" | "endDate" | "status" | "note"> & { totalSeats: number | null; bookedSeats: number | null };

/** Adds or changes one date. `tours` is only needed for a new one. */
export default function DepartureForm({ id, tourId, initial, online = 0, nights = 0, tours }: { id: string | null; tourId: string; initial: FormValues; online?: number; nights?: number; tours?: TourOption[] }) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tour, setTour] = useState(tourId);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const [ask, setAsk] = useState(false);
  const [busy, start] = useTransition();
  const set = (p: Partial<FormValues>) => {
    setD({ ...d, ...p });
    setSaid(null);
  };
  const long = tours?.find((t) => t.id === tour)?.nights ?? nights;
  const left = (d.totalSeats ?? 0) - (d.bookedSeats ?? 0) - online;
  const failed = { ok: false, error: "That didn't work. Please try again.", id: undefined };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveDeparture(id, tour, { ...d, totalSeats: d.totalSeats ?? 0, bookedSeats: d.bookedSeats ?? 0 }).catch(() => failed);
          if (!r.ok) return setSaid({ ok: false, text: r.error ?? "" });
          setSaved(d);
          setSaid({ ok: true, text: "Saved. The website is up to date." });
          if (id) router.refresh();
          else router.push(`/admin/departures/${r.id}`);
        });
      }}
    >
      <Card title="Date and seats">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {tours && (
            <Select
              label="Tour"
              value={tour}
              onChange={(v) => {
                setTour(v);
                if (d.startDate) set({ endDate: addDays(d.startDate, tours.find((t) => t.id === v)?.nights ?? 0) });
              }}
              options={tours.map((t) => ({ value: t.id, label: t.live ? t.name : `${t.name} (draft)` }))}
              className="sm:col-span-2"
            />
          )}
          <Field label="Starts">{(f) => <input id={f} type="date" required value={d.startDate} onChange={(e) => set({ startDate: e.target.value, endDate: e.target.value ? addDays(e.target.value, long) : d.endDate })} className={inputCls} />}</Field>
          <Field label="Ends">{(f) => <input id={f} type="date" required min={d.startDate} value={d.endDate} onChange={(e) => set({ endDate: e.target.value })} className={inputCls} />}</Field>
          <Num label="Total seats" value={d.totalSeats} onChange={(totalSeats) => set({ totalSeats })} />
          <Num label="Booked outside the website" value={d.bookedSeats} onChange={(bookedSeats) => set({ bookedSeats })} hint="By phone, WhatsApp or an agent. Website bookings are counted for you." />
          <Select
            label="Status"
            value={d.status}
            onChange={(status) => set({ status })}
            options={[
              { value: "open", label: "Open" },
              { value: "guaranteed", label: "Guaranteed" },
              { value: "sold_out", label: "Sold out" },
              { value: "cancelled", label: "Cancelled (hidden from the website)" },
            ]}
          />
          <Text label="Note" value={d.note} onChange={(note) => set({ note })} max={160} />
        </div>
        <p className={`mt-4 text-[15px] ${left < 0 ? "font-semibold text-[#B42318]" : "text-[#1C2226]/65"}`}>
          {left < 0 ? `${-left} more booked than there are seats` : d.status === "cancelled" ? "Customers won't see this date." : d.status === "sold_out" || left === 0 ? "The website shows this date as sold out." : `The website shows ${left} ${left === 1 ? "seat" : "seats"} left.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy || (id !== null && JSON.stringify(d) === JSON.stringify(saved))} className="rounded-xl bg-[#EF7F1A] px-6 py-3 font-bold disabled:opacity-45">
            {busy ? "Saving" : id ? "Save" : "Add date"}
          </button>
          {id && !ask && <button type="button" onClick={() => setAsk(true)} className="rounded-xl border border-[#1C2226]/20 px-4 py-3 text-sm font-bold text-[#B42318]">Delete date</button>}
          {said && <p role={said.ok ? "status" : "alert"} className={`font-semibold ${said.ok ? "text-[#1E3B34]" : "text-[#B42318]"}`}>{said.text}</p>}
        </div>
        {ask && id && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B42318]/30 p-4">
            <p>Delete this date for good?</p>
            <span className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  start(async () => {
                    const r = await deleteDeparture(id).catch(() => failed);
                    setAsk(false);
                    if (!r.ok) return setSaid({ ok: false, text: r.error ?? "" });
                    router.replace("/admin/departures");
                  })
                }
                className="rounded-xl bg-[#B42318] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              >
                Delete
              </button>
              <button type="button" onClick={() => setAsk(false)} className="rounded-xl border border-[#1C2226]/20 px-4 py-2.5 text-sm font-bold">Keep</button>
            </span>
          </div>
        )}
      </Card>
    </form>
  );
}
