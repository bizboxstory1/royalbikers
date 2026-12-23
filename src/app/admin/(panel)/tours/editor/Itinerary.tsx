"use client";

import { useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BedDouble, ChevronDown, Copy, GripVertical, Mountain, Plus, Tent, Trash2 } from "lucide-react";
import { daySchema, type TourDay } from "@/lib/tours/schema";
import { Num, Select, Text, Toggle } from "./fields";
import RichText from "./RichText";
import { GalleryField } from "./ImageFields";

let seq = 0;
const newId = () => `d-${++seq}`;

const blankDay = (n: number): TourDay => daySchema.parse({ title: `Day ${n}` });

function DayCard({ id, n, day, open, onToggle, onChange, onRemove, onDuplicate }: { id: string; n: number; day: TourDay; open: boolean; onToggle: () => void; onChange: (d: TourDay) => void; onRemove: () => void; onDuplicate: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const set = (p: Partial<TourDay>) => onChange({ ...day, ...p });
  const route = [day.from, day.to].filter(Boolean).join(" → ");
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`rounded-2xl border bg-white ${isDragging ? "z-10 border-[#EF7F1A] shadow-xl" : "border-[#1C2226]/10"}`}>
      <div className="flex items-center gap-1 p-2.5 sm:gap-2 sm:p-4">
        <button type="button" {...attributes} {...listeners} className="cursor-grab touch-none rounded-lg p-2.5 sm:p-1.5 text-[#1C2226]/40 hover:bg-[#1C2226]/5 active:cursor-grabbing" aria-label={`Drag day ${n}`}>
          <GripVertical className="size-4" />
        </button>
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={open}>
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${day.restDay ? "bg-[#1E3B34]/10 text-[#1E3B34]" : "bg-[#1C2226] text-white"}`}>{n}</span>
          <span className="min-w-0">
            <span className="block truncate font-bold">{day.title || `Day ${n}`}</span>
            <span className="block truncate text-sm text-[#1C2226]/55">
              {[route, day.distanceKm ? `${day.distanceKm} km` : "", day.highPoint ? `${day.highPoint}${day.altitudeFt ? ` ${day.altitudeFt.toLocaleString("en-GB")} ft` : ""}` : "", day.restDay ? "Rest day" : ""].filter(Boolean).join(" · ") || "Add details"}
            </span>
          </span>
          <ChevronDown className={`ml-auto size-5 shrink-0 text-[#1C2226]/40 transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open && (
        <div className="grid grid-cols-1 gap-5 border-t border-[#1C2226]/10 p-4 sm:p-6">
          <Text label="Day title" value={day.title} onChange={(v) => set({ title: v })} placeholder="Leh to Nubra Valley" max={160} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label="From" value={day.from} onChange={(v) => set({ from: v })} placeholder="Leh" />
            <Text label="To" value={day.to} onChange={(v) => set({ to: v })} placeholder="Nubra Valley" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Num label="Distance" suffix="km" value={day.distanceKm} onChange={(v) => set({ distanceKm: v })} />
            <Num label="Riding time" suffix="hours" step={0.5} value={day.rideHours} onChange={(v) => set({ rideHours: v })} />
            <Text label="Pass or high point" value={day.highPoint} onChange={(v) => set({ highPoint: v })} placeholder="Khardung La" />
            <Num label="Its altitude" suffix="ft" value={day.altitudeFt} onChange={(v) => set({ altitudeFt: v })} />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-semibold">What happens today</p>
            <RichText value={day.description} onChange={(v) => set({ description: v })} minHeight={140} />
          </div>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <Text label="Overnight at" value={day.overnight} onChange={(v) => set({ overnight: v })} placeholder="Hunder camp, Nubra Valley" />
            <Select
              label="Stay"
              value={day.stay}
              onChange={(v) => set({ stay: v })}
              options={[
                { value: "hotel", label: "Hotel" },
                { value: "camp", label: "Camp" },
                { value: "homestay", label: "Homestay" },
                { value: "none", label: "No stay (last day)" },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="text-sm font-semibold">Meals included</span>
            {(["b", "l", "d"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="checkbox" checked={day.meals[k]} onChange={(e) => set({ meals: { ...day.meals, [k]: e.target.checked } })} className="size-4 accent-[#EF7F1A]" />
                {{ b: "Breakfast", l: "Lunch", d: "Dinner" }[k]}
              </label>
            ))}
          </div>
          <Toggle label="Rest or sightseeing day" hint="No long ride today. Shown differently on the tour page." checked={day.restDay} onChange={(v) => set({ restDay: v })} />
          <div>
            <p className="mb-1.5 text-sm font-semibold">Photos for this day</p>
            <GalleryField compact folder="itinerary" value={day.photos} onChange={(v) => set({ photos: v })} />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[#1C2226]/10 pt-4">
            <button type="button" onClick={onDuplicate} className="flex items-center gap-1.5 rounded-xl border border-[#1C2226]/15 px-3 py-2 text-sm font-semibold hover:border-[#1C2226]/40">
              <Copy className="size-4" /> Duplicate day
            </button>
            <button type="button" onClick={() => window.confirm(`Delete day ${n}?`) && onRemove()} className="ml-auto flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#B42318]/10">
              <Trash2 className="size-4" /> Delete day
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function Itinerary({ days, onChange }: { days: TourDay[]; onChange: (d: TourDay[]) => void }) {
  // stable ids for drag and drop while the list is reordered
  const [ids, setIds] = useState(() => days.map(() => newId()));
  const [open, setOpen] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const update = (next: TourDay[], nextIds: string[]) => {
    setIds(nextIds);
    onChange(next);
  };
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = ids.indexOf(String(e.active.id));
    const to = ids.indexOf(String(e.over.id));
    update(arrayMove(days, from, to), arrayMove(ids, from, to));
  };
  const add = (rest = false) => {
    const id = newId();
    const prev = days.at(-1);
    const d = { ...blankDay(days.length + 1), from: prev?.to ?? "", ...(rest ? { title: "Rest day", restDay: true, to: prev?.to ?? "" } : {}) };
    update([...days, d], [...ids, id]);
    setOpen(id);
  };

  const totalKm = days.reduce((a, d) => a + (d.distanceKm ?? 0), 0);

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#1C2226]/65">
        <span className="flex items-center gap-1.5">
          <BedDouble className="size-4" /> {days.length} days, {Math.max(0, days.length - 1)} nights
        </span>
        {totalKm > 0 && (
          <span className="flex items-center gap-1.5">
            <Mountain className="size-4" /> {totalKm.toLocaleString("en-GB")} km of riding
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Tent className="size-4" /> Nights in camps: {days.filter((d) => d.stay === "camp").length}
        </span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol className="grid grid-cols-1 gap-2.5">
            {days.map((d, i) => (
              <DayCard
                key={ids[i]}
                id={ids[i]}
                n={i + 1}
                day={d}
                open={open === ids[i]}
                onToggle={() => setOpen(open === ids[i] ? null : ids[i])}
                onChange={(nd) => onChange(days.map((x, k) => (k === i ? nd : x)))}
                onRemove={() => update(days.filter((_, k) => k !== i), ids.filter((_, k) => k !== i))}
                onDuplicate={() => {
                  const id = newId();
                  update([...days.slice(0, i + 1), structuredClone(d), ...days.slice(i + 1)], [...ids.slice(0, i + 1), id, ...ids.slice(i + 1)]);
                  setOpen(id);
                }}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => add()} className="flex items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
          <Plus className="size-4" /> Add day
        </button>
        <button type="button" onClick={() => add(true)} className="flex items-center gap-2 rounded-xl border border-[#1C2226]/15 bg-white px-4 py-2.5 text-sm font-semibold hover:border-[#1C2226]/40">
          <Plus className="size-4" /> Add rest day
        </button>
      </div>
    </div>
  );
}
