"use client";

import Image from "@/components/Image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, Quote } from "lucide-react";
import { isUploading, useUploading } from "../tours/editor/upload";
import { faceThumb, thumb } from "@/lib/images";
import { LIMITS, initials, type AdminMember, type AdminTestimonial } from "@/lib/people/schema";
import type { TourImage } from "@/lib/tours/schema";
import { display } from "../../ui";
import { ImageField } from "../tours/editor/ImageFields";
import { Area, Card, Select, Text, Toggle } from "../tours/editor/fields";
import { savePerson, type Kind } from "./actions";

/** Every field of both forms; each form only shows and sends its own. */
type Draft = { name: string; role: string; about: string; from: string; quote: string; tour: string; photo: TourImage | null; visible: boolean };
const blank: Draft = { name: "", role: "", about: "", from: "", quote: "", tour: "", photo: null, visible: true };

const words = {
  team: { list: "Team", back: "/admin/team", add: "Add a person" },
  testimonials: { list: "Testimonials", back: "/admin/testimonials", add: "Add a testimonial" },
} as const;

/** The add and edit page for one team member or one testimonial. */
export default function PersonEditor({ kind, item, tours = [] }: { kind: Kind; item: AdminMember | AdminTestimonial | null; tours?: { id: string; title: string }[] }) {
  const router = useRouter();
  const w = words[kind];
  const team = kind === "team";
  const [start] = useState<Draft>(() => {
    if (!item) return blank;
    const { id: _id, ...rest } = item;
    void _id;
    return { ...blank, ...rest };
  });
  const [d, setD] = useState(start);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // Next.js keeps a page's state when you leave it, so a finished form has to clear itself
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setD(start);
      setBusy(false);
      setLeaving(false);
      setError("");
      setErrors({});
    },
    [start],
  );
  const leave = () => {
    finished.current = true;
    router.push(w.back);
  };
  const dirty = JSON.stringify(d) !== JSON.stringify(start);

  const set = (patch: Partial<Draft>) => {
    setD((x) => ({ ...x, ...patch }));
    // a field stops being marked as soon as it is changed
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
    setError("");
    setLeaving(false);
  };

  const uploading = useUploading();
  const save = async () => {
    if (isUploading()) return;
    if (busy || !dirty) return;
    setBusy(true);
    setError("");
    setLeaving(false);
    const { name, photo, visible } = d;
    try {
      const res = await savePerson(kind, item?.id ?? null, team ? { name, photo, visible, role: d.role, about: d.about } : { name, photo, visible, from: d.from, quote: d.quote, tour: d.tour });
      if (res.ok) return leave();
      setErrors(res.fields);
      setError(res.error);
    } catch {
      setError("Not saved. Check your connection and try again.");
    }
    setBusy(false);
  };

  // Ctrl/Cmd + S saves, like the tour editor
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  // closing the browser tab with unsaved changes
  useEffect(() => {
    if (!dirty || busy) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty, busy]);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="mx-auto max-w-6xl"
    >
      <div className="sticky top-14 z-30 -mx-4 -mt-6 mb-5 border-b border-[#1C2226]/10 bg-[#F3F4F2]/95 px-4 py-2.5 backdrop-blur sm:-mx-8 sm:mb-6 sm:mt-0 sm:px-8 lg:-mx-12 lg:top-0 lg:px-12">
        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href={w.back}
            aria-label={`Back to ${w.list}`}
            onClick={(e) => {
              if (!dirty || busy) return;
              e.preventDefault();
              setLeaving(true);
            }}
            className="flex shrink-0 items-center gap-1 rounded-lg py-2.5 pr-2 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]"
          >
            <ArrowLeft className="size-5 sm:size-4" /> <span className="max-sm:hidden">{w.list}</span>
          </Link>
          <h1 className="min-w-0 flex-1 truncate font-bold leading-tight sm:text-2xl">{d.name || w.add}</h1>
          <button type="submit" disabled={busy || uploading || !dirty} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-black disabled:opacity-40 sm:px-5">
            {busy || uploading ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {uploading ? "Uploading" : busy ? "Saving" : "Save"}
          </button>
        </div>
        {leaving && (
          <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4B223]/25 py-1.5 pl-4 pr-1.5 text-sm font-semibold">
            Your changes are not saved.
            <button type="button" onClick={leave} className="rounded-lg bg-white px-3 py-2 hover:bg-[#1C2226]/5">
              Leave without saving
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-2 rounded-xl bg-[#B42318]/10 px-4 py-2.5 text-sm font-semibold text-[#B42318]">
            {error}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid grid-cols-1 gap-5">
          <Card title={team ? "About" : "Testimonial"}>
            <div className="grid grid-cols-1 gap-5">
              {!team && <Area label="What the rider said" value={d.quote} onChange={(quote) => set({ quote })} rows={5} max={LIMITS.quote} error={errors.quote} hint="Use the rider's own words. Quote marks are added for you." />}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Text label="Name" value={d.name} onChange={(name) => set({ name })} error={errors.name} />
                {team ? (
                  <Text label="Role" value={d.role} onChange={(role) => set({ role })} error={errors.role} placeholder="Ride leader" />
                ) : (
                  <Text label="Country or city" value={d.from} onChange={(from) => set({ from })} error={errors.from} placeholder="Australia" />
                )}
              </div>
              {team && <Area label="Short bio" value={d.about} onChange={(about) => set({ about })} rows={4} max={LIMITS.about} error={errors.about} />}
            </div>
          </Card>
          <Card title="Photo" hint={team ? "A portrait with the face clearly visible works best." : "Optional. Without one, the rider's initials are shown."}>
            <ImageField value={d.photo} onChange={(photo) => set({ photo })} folder={team ? "team" : "riders"} ratio="aspect-square max-w-64" />
            {errors.photo && <p className="mt-2 text-sm font-medium text-[#B42318]">{errors.photo}</p>}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:sticky lg:top-24">
          <section aria-label="Preview">
            <p className="mb-2 text-sm font-semibold text-[#1C2226]/65">How it looks on the website</p>
            {team ? <MemberPreview d={d} /> : <QuotePreview d={d} />}
          </section>
          <Card>
            <div className="grid grid-cols-1 gap-5">
              <Toggle label="Show on the website" hint={d.visible ? undefined : "Saved here, hidden from visitors."} checked={d.visible} onChange={(visible) => set({ visible })} />
              {!team && (
                <div>
                  <Select label="Tour they rode" value={d.tour} onChange={(tour) => set({ tour })} options={[{ value: "", label: "Not linked to a tour" }, ...tours.map((t) => ({ value: t.id, label: t.title }))]} />
                  <p className="mt-1.5 text-sm text-[#1C2226]/60">Pick one to show this quote on that tour&apos;s page too.</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}

function MemberPreview({ d }: { d: Draft }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#1C2226]/15 max-lg:max-w-80">
      {d.photo && <Image src={thumb(d.photo.url, 900)} width={900} height={675} sizes="420px" alt="" className="absolute inset-0 size-full object-cover object-top" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        {d.role && <span className="inline-block rounded-full bg-[#EF7F1A] px-3 py-1 text-sm font-bold text-[#1C2226]">{d.role}</span>}
        <p className={`${display} mt-2 text-4xl leading-none`}>{d.name || "Name"}</p>
        <p className="mt-2 text-sm text-white/85">{d.about}</p>
      </div>
    </div>
  );
}

function QuotePreview({ d }: { d: Draft }) {
  return (
    <div className="flex min-h-80 flex-col rounded-3xl bg-[#7B1E2A] p-6 text-white max-lg:max-w-80">
      <Quote className="size-8 opacity-60" />
      <p className={`${display} mt-4 break-words leading-[1.1] ${d.quote.length > 170 ? "text-xl" : "text-2xl"} ${d.quote ? "" : "opacity-60"}`}>{d.quote || "The rider's words appear here."}</p>
      <div className="mt-auto flex items-center gap-3 pt-6">
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#1C2226] font-bold ring-2 ring-white/70">
          {d.photo ? <Image src={faceThumb(d.photo.url, 160)} width={64} height={64} alt="" className="size-full object-cover" /> : initials(d.name)}
        </span>
        <span className="min-w-0">
          <span className="block font-bold">{d.name || "Name"}</span>
          <span className="opacity-80">{d.from}</span>
        </span>
      </div>
    </div>
  );
}
