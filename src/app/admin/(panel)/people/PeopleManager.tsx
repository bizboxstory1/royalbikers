"use client";

import Image from "@/components/Image";
import { useState, useTransition } from "react";
import Link from "next/link";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { faceThumb } from "@/lib/images";
import { initials, type AdminMember, type AdminTestimonial } from "@/lib/people/schema";
import { deletePerson, reorder, setVisible } from "./actions";

type Props = { kind: "team"; items: AdminMember[]; tours?: undefined } | { kind: "testimonials"; items: AdminTestimonial[]; tours: { id: string; title: string }[] };
type Row = { id: string; name: string; sub: string; text: string; photo: string; visible: boolean };

const words = {
  team: { add: "Add a person", empty: "No one here yet", emptyHint: "Add the people riders will meet. The section stays off the website until someone is added." },
  testimonials: { add: "Add a testimonial", empty: "No testimonials yet", emptyHint: "Add what a rider said. The section stays off the website until one is added." },
};

export default function PeopleManager(props: Props) {
  const { kind } = props;
  const w = words[kind];
  const tourName = new Map(props.tours?.map((t) => [t.id, t.title]));
  const saved: Row[] =
    props.kind === "team"
      ? props.items.map((x) => ({ id: x.id, name: x.name, sub: x.role, text: x.about, photo: x.photo?.url ?? "", visible: x.visible }))
      : props.items.map((x) => ({ id: x.id, name: x.name, sub: [x.from, tourName.get(x.tour)].filter(Boolean).join(", "), text: x.quote, photo: x.photo?.url ?? "", visible: x.visible }));
  // the order while a move is being saved
  const [moved, setMoved] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const rows = moved ? [...saved].sort((a, b) => moved.indexOf(a.id) - moved.indexOf(b.id)) : saved;
  const run = (job: () => Promise<unknown>) =>
    start(async () => {
      setError("");
      try {
        await job();
      } catch {
        setError("That change was not saved. Check your connection and try again.");
      }
      setMoved(null);
    });
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const ids = rows.map((r) => r.id);
    const next = arrayMove(ids, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)));
    setMoved(next);
    run(() => reorder(kind, next));
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#1C2226]/65" aria-live="polite">
          {busy ? "Saving..." : rows.length > 1 ? "Drag to change the order on the website." : ""}
        </p>
        <Link href={`/admin/${kind}/new`} className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-5 py-3 font-bold text-[#1C2226] transition hover:bg-[#F4B223]">
          <Plus className="size-4" /> {w.add}
        </Link>
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-[#B42318]/10 px-4 py-3 font-semibold text-[#B42318]">
          {error}
        </p>
      )}
      {rows.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
          <p className="text-lg font-bold">{w.empty}</p>
          <p className="mx-auto mt-1 max-w-md text-[#1C2226]/60">{w.emptyHint}</p>
        </div>
      ) : (
        <DndContext id={`order-${kind}`} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
            <ul className="grid grid-cols-1 gap-3">
              {rows.map((r) => (
                <RowCard
                  key={r.id}
                  row={r}
                  href={`/admin/${kind}/${r.id}`}
                  busy={busy}
                  onVisible={() => run(() => setVisible(kind, r.id, !r.visible))}
                  onDelete={() => run(() => deletePerson(kind, r.id))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </>
  );
}

function RowCard({ row, href, busy, onVisible, onDelete }: { row: Row; href: string; busy: boolean; onVisible: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id });
  const [sure, setSure] = useState(false);
  const btn = "flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition disabled:opacity-50";
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`grid grid-cols-[auto_3.5rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2.5 rounded-2xl border border-[#1C2226]/10 bg-white p-3 sm:grid-cols-[auto_4.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 ${isDragging ? "relative z-10 shadow-xl" : ""}`}
    >
      <button type="button" {...attributes} {...listeners} aria-label={`Move ${row.name}`} className="grid h-14 w-8 cursor-grab touch-none place-items-center rounded-lg text-[#1C2226]/50 hover:bg-[#1C2226]/5 active:cursor-grabbing">
        <GripVertical className="size-5" />
      </button>
      <span className={`grid aspect-square place-items-center overflow-hidden rounded-xl bg-[#1C2226]/10 font-bold text-[#1C2226]/60 ${row.visible ? "" : "opacity-45"}`}>
        {row.photo ? <Image src={faceThumb(row.photo, 200)} width={64} height={64} alt="" className="size-full object-cover" /> : initials(row.name)}
      </span>
      <div className={`min-w-0 ${row.visible ? "" : "opacity-60"}`}>
        <p className="flex flex-wrap items-center gap-x-2 font-bold leading-snug sm:text-lg">
          <Link href={href} className="hover:underline">
            {row.name}
          </Link>
          {!row.visible && <span className="rounded-full bg-[#1C2226]/10 px-2 py-0.5 text-xs">Hidden</span>}
        </p>
        {row.sub && <p className="text-sm font-semibold text-[#1C2226]/65">{row.sub}</p>}
        <p className="mt-0.5 line-clamp-2 text-sm text-[#1C2226]/70">{row.text}</p>
      </div>
      <div className="col-span-3 flex gap-1 border-t border-[#1C2226]/10 pt-2.5 max-sm:*:flex-1 sm:col-span-1 sm:border-0 sm:pt-0">
        {sure ? (
          <>
            <button type="button" disabled={busy} onClick={onDelete} className={`${btn} bg-[#B42318] text-white`}>
              Delete for good
            </button>
            <button type="button" onClick={() => setSure(false)} className={`${btn} hover:bg-[#1C2226]/5`}>
              Keep
            </button>
          </>
        ) : (
          <>
            <Link href={href} aria-label={`Edit ${row.name}`} className={`${btn} bg-[#1C2226] text-white`}>
              <Pencil className="size-4" /> Edit
            </Link>
            <button type="button" disabled={busy} onClick={onVisible} aria-label={`${row.visible ? "Hide" : "Show"} ${row.name}`} className={`${btn} hover:bg-[#1C2226]/5`}>
              {row.visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {row.visible ? "Hide" : "Show"}
            </button>
            <button type="button" onClick={() => setSure(true)} aria-label={`Delete ${row.name}`} className={`${btn} text-[#B42318] hover:bg-[#B42318]/10`}>
              <Trash2 className="size-4" />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
