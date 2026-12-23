"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { faceThumb } from "@/lib/images";
import { LIMITS, initials, type AdminMember, type AdminTestimonial } from "@/lib/people/schema";
import type { TourImage } from "@/lib/tours/schema";
import { ImageField } from "../tours/editor/ImageFields";
import { Area, Select, Text, Toggle } from "../tours/editor/fields";
import { deletePerson, reorder, savePerson, setVisible, type Kind } from "./actions";

type Props = { kind: "team"; items: AdminMember[]; tours?: undefined } | { kind: "testimonials"; items: AdminTestimonial[]; tours: { id: string; title: string }[] };
/** Every field of both forms; each form only shows and sends its own. */
type Draft = { name: string; role: string; about: string; from: string; quote: string; tour: string; photo: TourImage | null; visible: boolean };
type Row = Draft & { id: string };

const blank: Draft = { name: "", role: "", about: "", from: "", quote: "", tour: "", photo: null, visible: true };
const words = {
  team: { add: "Add a person", edit: "Edit person", empty: "No one here yet", emptyHint: "Add the people riders will meet. The section stays off the website until someone is added." },
  testimonials: { add: "Add a testimonial", edit: "Edit testimonial", empty: "No testimonials yet", emptyHint: "Add what a rider said. The section stays off the website until one is added." },
};

export default function PeopleManager(props: Props) {
  const { kind } = props;
  const w = words[kind];
  const saved: Row[] = props.items.map((x) => ({ ...blank, ...x }));
  const tourName = new Map(props.tours?.map((t) => [t.id, t.title]));
  // the order while a move is being saved
  const [moved, setMoved] = useState<string[] | null>(null);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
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
        <button type="button" onClick={() => setEditing("new")} className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-5 py-3 font-bold text-[#1C2226] transition hover:bg-[#F4B223]">
          <Plus className="size-4" /> {w.add}
        </button>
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
                  sub={kind === "team" ? r.role : [r.from, tourName.get(r.tour)].filter(Boolean).join(", ")}
                  text={kind === "team" ? r.about : r.quote}
                  busy={busy}
                  onEdit={() => setEditing(r)}
                  onVisible={() => run(() => setVisible(kind, r.id, !r.visible))}
                  onDelete={() => run(() => deletePerson(kind, r.id))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      {editing && <Editor kind={kind} tours={props.tours ?? []} start={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function RowCard({ row, sub, text, busy, onEdit, onVisible, onDelete }: { row: Row; sub: string; text: string; busy: boolean; onEdit: () => void; onVisible: () => void; onDelete: () => void }) {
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
        {row.photo ? <img src={faceThumb(row.photo.url, 200)} alt="" className="size-full object-cover" /> : initials(row.name)}
      </span>
      <div className={`min-w-0 ${row.visible ? "" : "opacity-60"}`}>
        <p className="flex flex-wrap items-center gap-x-2 font-bold leading-snug sm:text-lg">
          {row.name}
          {!row.visible && <span className="rounded-full bg-[#1C2226]/10 px-2 py-0.5 text-xs">Hidden</span>}
        </p>
        {sub && <p className="text-sm font-semibold text-[#1C2226]/65">{sub}</p>}
        <p className="mt-0.5 line-clamp-2 text-sm text-[#1C2226]/70">{text}</p>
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
            <button type="button" onClick={onEdit} aria-label={`Edit ${row.name}`} className={`${btn} bg-[#1C2226] text-white`}>
              <Pencil className="size-4" /> Edit
            </button>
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

function Editor({ kind, tours, start, onClose }: { kind: Kind; tours: { id: string; title: string }[]; start: Row | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [d, setD] = useState<Draft>(start ?? blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<Draft>) => {
    setD((x) => ({ ...x, ...patch }));
    // a field stops being marked as soon as it is changed
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
    setError("");
  };
  const dirty = JSON.stringify(d) !== JSON.stringify(start ?? blank);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  const leave = () => {
    if (busy || (dirty && !window.confirm("Close without saving your changes?"))) return;
    onClose();
  };
  const save = async () => {
    setBusy(true);
    setError("");
    const { name, photo, visible } = d;
    try {
      const res = await savePerson(
        kind,
        start?.id ?? null,
        kind === "team" ? { name, photo, visible, role: d.role, about: d.about } : { name, photo, visible, from: d.from, quote: d.quote, tour: d.tour },
      );
      if (res.ok) return onClose();
      setErrors(res.fields);
      setError(res.error);
    } catch {
      setError("Not saved. Check your connection and try again.");
    }
    setBusy(false);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={heading}
      onCancel={(e) => {
        // a file picker inside the dialog also fires "cancel"
        if (e.target !== dialog.current) return;
        e.preventDefault();
        leave();
      }}
      className="m-auto max-h-[94svh] w-[min(42rem,calc(100vw-1rem))] max-w-none overflow-y-auto rounded-2xl bg-[#F6F5F2] p-0 text-[#1C2226] shadow-2xl backdrop:bg-black/60"
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) save();
        }}
      >
        <div className="flex items-center justify-between gap-4 px-4 pb-1 pt-4 sm:px-6 sm:pt-5">
          <h2 id={heading} className="text-xl font-bold">
            {start ? words[kind].edit : words[kind].add}
          </h2>
          <button type="button" onClick={leave} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-[#1C2226]/5 hover:bg-[#1C2226]/10">
            <X className="size-5" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 px-4 py-3 sm:px-6">
          {kind === "testimonials" && <Area label="What the rider said" value={d.quote} onChange={(quote) => set({ quote })} rows={4} max={LIMITS.quote} error={errors.quote} hint="Use the rider's own words. Quote marks are added for you." />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Text label="Name" value={d.name} onChange={(name) => set({ name })} error={errors.name} />
            {kind === "team" ? (
              <Text label="Role" value={d.role} onChange={(role) => set({ role })} error={errors.role} placeholder="Ride leader" />
            ) : (
              <Text label="Country or city" value={d.from} onChange={(from) => set({ from })} error={errors.from} placeholder="Australia" />
            )}
          </div>
          {kind === "team" && <Area label="Short bio" value={d.about} onChange={(about) => set({ about })} rows={3} max={LIMITS.about} error={errors.about} />}
          {kind === "testimonials" && (
            <Select label="Tour they rode (optional, also shows the quote on that tour's page)" value={d.tour} onChange={(tour) => set({ tour })} options={[{ value: "", label: "Not linked to a tour" }, ...tours.map((t) => ({ value: t.id, label: t.title }))]} />
          )}
          <div>
            <p className="mb-1.5 text-sm font-semibold">
              Photo {kind === "testimonials" && <span className="font-normal text-[#1C2226]/55">(optional, initials show without one)</span>}
            </p>
            <ImageField value={d.photo} onChange={(photo) => set({ photo })} folder={kind === "team" ? "team" : "riders"} ratio="aspect-square max-w-48" />
            {errors.photo && <p className="mt-1.5 text-sm font-medium text-[#B42318]">{errors.photo}</p>}
          </div>
          <Toggle label="Show on the website" checked={d.visible} onChange={(visible) => set({ visible })} />
        </div>
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-[#1C2226]/10 bg-[#F6F5F2] px-4 py-3 sm:px-6">
          {error && (
            <p role="alert" className="mr-auto text-sm font-semibold text-[#B42318]">
              {error}
            </p>
          )}
          <button type="button" onClick={leave} className="rounded-xl px-4 py-2.5 font-semibold hover:bg-[#1C2226]/5">
            Cancel
          </button>
          <button type="submit" disabled={busy || !dirty} className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-6 py-2.5 font-bold text-[#1C2226] transition hover:bg-[#F4B223] disabled:opacity-50">
            {busy && <Loader2 className="size-4 animate-spin" />} {busy ? "Saving" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
