"use client";

import Image from "@/components/Image";
import { useRef, useState } from "react";
import { DndContext, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import type { TourImage } from "@/lib/tours/schema";
import { thumb, uploadImage } from "./upload";
import { inputCls } from "./fields";
import type { UploadSub } from "../actions";

type Folder = UploadSub;

function useUploader(folder: Folder) {
  const [busy, setBusy] = useState<{ done: number; total: number; pct: number } | null>(null);
  const [error, setError] = useState("");
  async function run(files: File[]): Promise<TourImage[]> {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    if (!imgs.length) return [];
    setError("");
    const out: TourImage[] = [];
    for (let i = 0; i < imgs.length; i++) {
      setBusy({ done: i, total: imgs.length, pct: 0 });
      try {
        out.push(await uploadImage(imgs[i], folder, (pct) => setBusy({ done: i, total: imgs.length, pct })));
      } catch (e) {
        setError(`${imgs[i].name}: ${(e as Error).message}`);
      }
    }
    setBusy(null);
    return out;
  }
  return { busy, error, run };
}

function DropZone({ onFiles, multiple, busy, compact }: { onFiles: (f: File[]) => void; multiple?: boolean; busy: { done: number; total: number; pct: number } | null; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles([...e.dataTransfer.files]);
      }}
      disabled={!!busy}
      className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition ${
        compact ? "min-h-32 p-4" : "min-h-44 p-6"
      } ${over ? "border-[#EF7F1A] bg-[#EF7F1A]/5" : "border-[#1C2226]/15 bg-[#1C2226]/[0.02] hover:border-[#1C2226]/35"}`}
    >
      {busy ? (
        <>
          <Loader2 className="size-6 animate-spin text-[#EF7F1A]" />
          <span className="text-sm font-semibold">
            Uploading {busy.done + 1} of {busy.total} · {busy.pct}%
          </span>
        </>
      ) : (
        <>
          <UploadCloud className="size-6 text-[#1C2226]/50" />
          <span className="text-sm font-semibold">{multiple ? "Drop photos here or click to choose" : "Drop a photo here or click to choose"}</span>
          <span className="text-xs text-[#1C2226]/50">JPG, PNG or WebP. Large photos are fine, they are resized for the website.</span>
        </>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
    </button>
  );
}

export function ImageField({ value, onChange, folder = "tours", ratio = "aspect-[16/9]" }: { value: TourImage | null; onChange: (v: TourImage | null) => void; folder?: Folder; ratio?: string }) {
  const { busy, error, run } = useUploader(folder);
  if (!value)
    return (
      <div>
        <DropZone
          busy={busy}
          onFiles={async (f) => {
            const [img] = await run(f.slice(0, 1));
            if (img) onChange(img);
          }}
        />
        {error && <p className="mt-2 text-sm font-medium text-[#B42318]">{error}</p>}
      </div>
    );
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className={`relative overflow-hidden rounded-xl bg-[#1C2226]/5 ${ratio}`}>
        <Image src={thumb(value.url, 900)} width={900} height={675} sizes="600px" alt={value.alt} className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold">
          Describe the photo <span className="font-normal text-[#1C2226]/50">(for Google and screen readers)</span>
          <input value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} className={`${inputCls} mt-1.5`} />
        </label>
        <div className="mt-auto flex gap-2">
          <ReplaceButton folder={folder} onDone={(img) => onChange({ ...img, alt: value.alt || img.alt })} />
          <button type="button" onClick={() => onChange(null)} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#B42318]/10">
            <Trash2 className="size-4" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}

function ReplaceButton({ folder, onDone }: { folder: Folder; onDone: (img: TourImage) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, error, run } = useUploader(folder);
  return (
    <>
      <button type="button" disabled={!!busy} onClick={() => input.current?.click()} className="flex items-center gap-1.5 rounded-xl border border-[#1C2226]/15 px-3 py-2 text-sm font-semibold hover:border-[#1C2226]/40">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} {busy ? `${busy.pct}%` : "Replace"}
      </button>
      {error && <span className="self-center text-sm text-[#B42318]">{error}</span>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const [img] = await run([...(e.target.files ?? [])].slice(0, 1));
          e.target.value = "";
          if (img) onDone(img);
        }}
      />
    </>
  );
}

function Tile({ id, img, onAlt, onRemove, first }: { id: string; img: TourImage; onAlt: (alt: string) => void; onRemove: () => void; first: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`overflow-hidden rounded-xl border border-[#1C2226]/10 bg-white ${isDragging ? "z-10 shadow-xl" : ""}`}>
      <div className="relative aspect-[4/3] bg-[#1C2226]/5">
        <Image src={thumb(img.url)} width={900} height={675} sizes="240px" alt={img.alt} className="absolute inset-0 size-full object-cover" />
        <button type="button" {...attributes} {...listeners} className="absolute left-2 top-2 cursor-grab touch-none rounded-lg bg-white/90 p-2.5 sm:p-1.5 active:cursor-grabbing" aria-label="Drag to reorder">
          <GripVertical className="size-4" />
        </button>
        <button type="button" onClick={onRemove} className="absolute right-2 top-2 rounded-lg bg-white/90 p-2.5 sm:p-1.5 text-[#B42318]" aria-label="Remove photo">
          <Trash2 className="size-4" />
        </button>
        {first && <span className="absolute bottom-2 left-2 rounded-full bg-[#1C2226] px-2 py-0.5 text-xs font-semibold text-white">Shown first</span>}
      </div>
      <input value={img.alt} onChange={(e) => onAlt(e.target.value)} placeholder="Describe the photo" className="w-full border-t border-[#1C2226]/10 px-3 py-2 text-sm outline-none focus:bg-[#EF7F1A]/5" />
    </li>
  );
}

export function GalleryField({ value, onChange, folder = "tours", compact }: { value: TourImage[]; onChange: (v: TourImage[]) => void; folder?: Folder; compact?: boolean }) {
  const { busy, error, run } = useUploader(folder);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const ids = value.map((img, i) => `${img.publicId || img.url}-${i}`);
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    onChange(arrayMove(value, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id))));
  };
  return (
    <div className="grid gap-4">
      {value.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <ul className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"}`}>
              {value.map((img, i) => (
                <Tile
                  key={ids[i]}
                  id={ids[i]}
                  img={img}
                  first={!compact && i === 0}
                  onAlt={(alt) => onChange(value.map((x, k) => (k === i ? { ...x, alt } : x)))}
                  onRemove={() => onChange(value.filter((_, k) => k !== i))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <DropZone multiple compact={compact || value.length > 0} busy={busy} onFiles={async (f) => onChange([...value, ...(await run(f))])} />
      {error && <p className="text-sm font-medium text-[#B42318]">{error}</p>}
    </div>
  );
}
