"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, Loader2, Plus, Trash2, TriangleAlert, X } from "lucide-react";
import { isUploading, useUploading } from "./upload";
import { CURRENCIES, DESTINATIONS, DIFFICULTY, MONTHS, departureSchema, slugify, type DepartureInput, type Money, type TourInput } from "@/lib/tours/schema";
import type { CategoryRecord } from "@/lib/tours/data";
import { createCategory, deleteCategory, deleteTour, renameCategory, saveTour } from "../actions";
import { Area, Card, Chips, Field, ListEditor, Num, Select, Text, Toggle, inputCls } from "./fields";
import { GalleryField, ImageField } from "./ImageFields";
import Itinerary from "./Itinerary";
import RichText from "./RichText";
import Seo from "./Seo";

// the map needs the browser
const RouteBuilder = dynamic(() => import("./RouteBuilder"), { ssr: false, loading: () => <div className="h-[32rem] animate-pulse rounded-2xl bg-[#1C2226]/5" /> });

const TABS = [
  { key: "basics", label: "Basics", fields: ["title", "slug", "destination", "summary", "overview", "highlights", "nights", "startPoint", "endPoint"] },
  { key: "photos", label: "Photos", fields: ["hero", "gallery", "mapImage"] },
  { key: "itinerary", label: "Itinerary", fields: ["itinerary"] },
  { key: "route", label: "Route map", fields: ["route"] },
  { key: "prices", label: "Prices", fields: ["prices"] },
  { key: "dates", label: "Dates", fields: ["departures"] },
  { key: "details", label: "Included & FAQs", fields: ["inclusions", "exclusions", "faqs"] },
  { key: "seo", label: "SEO", fields: ["seo"] },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const SYMBOL: Record<string, string> = { GBP: "£", INR: "₹", USD: "$", EUR: "€" };
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/* A save reloads the editor with the stored tour. This carries the open tab and the message across. */
let kept: { id: string; tab: TabKey; toast: string } | null = null;

export default function TourEditor({ id, initial, categories: initialCats }: { id: string | null; initial: TourInput; categories: CategoryRecord[] }) {
  const router = useRouter();
  const [tour, setTour] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<TabKey>(() => (kept && kept.id === id ? kept.tab : "basics"));
  const [cats, setCats] = useState(initialCats);
  const [errors, setErrors] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const [toast, setToast] = useState(() => (kept && kept.id === id ? kept.toast : ""));
  const [pending, start] = useTransition();
  const uploading = useUploading();
  const slugTouched = useRef(!!id);

  const dirty = useMemo(() => JSON.stringify(tour) !== saved, [tour, saved]);
  const set = (p: Partial<TourInput>) => setTour((t) => ({ ...t, ...p }));

  // Next.js keeps a page's state when you leave it: once a tour is created, "New tour" has to start empty again
  const created = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!created.current) return;
      created.current = false;
      slugTouched.current = false;
      setTour(initial);
      setSaved(JSON.stringify(initial));
      setTab("basics");
      setToast("");
    },
    [initial],
  );

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty]);

  const save = () =>
    !isUploading() &&
    start(async () => {
      const res = await saveTour(id, tour);
      if (!res.ok) {
        setErrors({ message: res.error, fields: res.fields ?? {} });
        const bad = Object.keys(res.fields ?? {})[0]?.split(".")[0];
        const t = TABS.find((x) => (x.fields as readonly string[]).includes(bad ?? ""));
        if (t) setTab(t.key);
        return;
      }
      setErrors(null);
      setSaved(JSON.stringify(tour));
      const message = tour.status === "published" ? "Saved. The website is updated." : "Saved as a draft.";
      setToast(message);
      kept = { id: res.id, tab, toast: message };
      if (!id) {
        created.current = true;
        router.replace(`/admin/tours/${res.id}`);
      } else router.refresh();
    });

  useEffect(() => {
    kept = null;
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Ctrl/Cmd + S saves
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

  const err = (k: string) => errors?.fields[k];
  const tabHasError = (key: TabKey) => !!errors && Object.keys(errors.fields).some((f) => (TABS.find((t) => t.key === key)!.fields as readonly string[]).includes(f.split(".")[0]));

  return (
    <div className="mx-auto max-w-6xl">
      {/* top bar */}
      <div className="sticky top-14 z-30 -mx-4 -mt-6 mb-5 border-b border-[#1C2226]/10 bg-[#F3F4F2]/95 px-4 pb-0 pt-2.5 backdrop-blur sm:-mx-8 sm:mb-6 sm:mt-0 sm:px-8 lg:-mx-12 lg:top-0 lg:px-12">
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href="/admin/tours" aria-label="All tours" className="flex shrink-0 items-center gap-1 rounded-lg py-2.5 pr-2 text-sm font-semibold text-[#1C2226]/60 hover:text-[#1C2226]">
            <ArrowLeft className="size-5 sm:size-4" /> <span className="max-sm:hidden">Tours</span>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-bold leading-tight sm:text-2xl">{tour.title || "New tour"}</h1>
            <p className="text-xs text-[#1C2226]/60 sm:hidden">{tour.status === "published" ? "Published" : "Draft"}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold max-sm:hidden ${tour.status === "published" ? "bg-[#1E3B34] text-white" : "bg-[#1C2226]/10"}`}>{tour.status === "published" ? "Published" : "Draft"}</span>
          {id && (
            <a href={initial.status === "published" ? `/tours/${initial.slug}` : `/admin/preview/${id}`} target="_blank" className="flex shrink-0 items-center gap-1.5 rounded-xl p-3 text-sm font-semibold hover:bg-[#1C2226]/5 sm:px-3 sm:py-2">
              <ExternalLink className="size-4" /> <span className="max-sm:sr-only">{initial.status === "published" ? "View" : "Preview"}</span>
            </a>
          )}
          <button type="button" onClick={save} disabled={pending || uploading || (!dirty && !!id)} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-2.5 text-sm font-bold sm:px-5 text-white transition hover:bg-black disabled:opacity-40">
            {pending || uploading ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {uploading ? "Uploading" : pending ? "Saving" : id ? (dirty ? "Save" : "Saved") : "Create"}
          </button>
        </div>
        <nav className="-mb-px mt-1.5 flex gap-1 overflow-x-auto max-sm:-mx-4 max-sm:px-3 sm:mt-3 [scrollbar-width:none]" aria-label="Tour sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={(e) => {
                setTab(t.key);
                e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" });
              }}
              aria-current={tab === t.key}
              className={`relative shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition ${tab === t.key ? "border-[#EF7F1A] text-[#1C2226]" : "border-transparent text-[#1C2226]/55 hover:text-[#1C2226]"}`}
            >
              {t.label}
              {tabHasError(t.key) && <span className="absolute right-0.5 top-1.5 size-2 rounded-full bg-[#B42318]" />}
            </button>
          ))}
        </nav>
      </div>

      {errors && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#B42318]/25 bg-[#B42318]/5 p-4" role="alert">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[#B42318]" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">{errors.message}</p>
            <ul className="mt-1 text-sm text-[#1C2226]/75">
              {Object.entries(errors.fields)
                .slice(0, 6)
                .map(([k, v]) => (
                  <li key={k}>
                    {k.replace(/\.(\d+)\./g, (_, n) => ` ${Number(n) + 1} `).replace(/\./g, " ")}: {v}
                  </li>
                ))}
            </ul>
          </div>
          <button type="button" onClick={() => setErrors(null)} aria-label="Dismiss" className="rounded-lg p-1 hover:bg-[#1C2226]/5">
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* ------------ BASICS ------------ */}
      {tab === "basics" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid grid-cols-1 content-start gap-5">
            <Card title="Tour">
              <div className="grid grid-cols-1 gap-5">
                <Text
                  label="Tour name"
                  value={tour.title}
                  error={err("title")}
                  onChange={(v) => set({ title: v, ...(slugTouched.current ? {} : { slug: slugify(v) }) })}
                  placeholder="Ultimate Himalayan Adventure"
                />
                <Text
                  label="Page address"
                  prefix="/tours/"
                  value={tour.slug}
                  error={err("slug")}
                  onChange={(v) => {
                    slugTouched.current = true;
                    set({ slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
                  }}
                  hint={id && initial.status === "published" && tour.slug !== initial.slug ? "Changing a live address: add the old one under SEO → Advanced so links keep working." : undefined}
                />
                <Area label="Summary" value={tour.summary} onChange={(v) => set({ summary: v })} max={400} rows={3} hint="One or two sentences for tour cards and search results." placeholder="10 nights through Nubra, Pangong, Hanle and Tso Moriri, over Khardung La and Umling La." />
                <div>
                  <p className="mb-1.5 text-sm font-semibold">Overview</p>
                  <RichText value={tour.overview} onChange={(v) => set({ overview: v })} minHeight={200} />
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-semibold">Highlights</p>
                  <ListEditor items={tour.highlights} onChange={(v) => set({ highlights: v })} placeholder="Ride Umling La, the world's highest motorable road" addLabel="Add" />
                </div>
              </div>
            </Card>

            <Card title="Ride facts" hint="Shown in the facts bar on the tour page and on tour cards.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Text label="Starts in" value={tour.startPoint} onChange={(v) => set({ startPoint: v })} placeholder="Leh" />
                <Text label="Ends in" value={tour.endPoint} onChange={(v) => set({ endPoint: v })} placeholder="Leh" />
                <Num label="Nights" value={tour.nights} onChange={(v) => set({ nights: v ?? 0 })} hint={`${tour.nights + 1} days`} />
                <Text label="Ride level" value={tour.rideLevel} onChange={(v) => set({ rideLevel: v })} placeholder="Tarmac, off-road and no-road" />
                <Num label="Highest point" suffix="ft" value={tour.maxAltitudeFt} onChange={(v) => set({ maxAltitudeFt: v })} hint="Filled from the route map, or type it." />
                <Num label="Total distance" suffix="km" value={tour.distanceKm} onChange={(v) => set({ distanceKm: v })} hint="Filled from the route map, or type it." />
                <Select label="Difficulty" value={tour.difficulty} onChange={(v) => set({ difficulty: v })} options={DIFFICULTY.map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }))} />
                <div className="grid grid-cols-2 gap-3">
                  <Num label="Group from" value={tour.groupMin} onChange={(v) => set({ groupMin: v })} suffix="riders" />
                  <Num label="Group up to" value={tour.groupMax} onChange={(v) => set({ groupMax: v })} suffix="riders" />
                </div>
                <div className="sm:col-span-2">
                  <p className="mb-2 text-sm font-semibold">Best months</p>
                  <Chips options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))} value={tour.bestMonths} onChange={(v) => set({ bestMonths: [...v].sort((a, b) => a - b) })} />
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 content-start gap-5">
            <Card title="Visibility">
              <div className="grid grid-cols-1 gap-4">
                <Toggle label="Published" hint="Show this tour on the website." checked={tour.status === "published"} onChange={(v) => set({ status: v ? "published" : "draft" })} />
                <Toggle label="Featured" hint="Show on the home page." checked={tour.featured} onChange={(v) => set({ featured: v })} />
                <Num label="Sort order" value={tour.order} onChange={(v) => set({ order: v ?? 0 })} hint="Lower numbers show first." />
              </div>
            </Card>
            <Card title="Where">
              <Select label="Destination" value={tour.destination} onChange={(v) => set({ destination: v })} options={DESTINATIONS.map((d) => ({ value: d.key, label: d.name }))} />
            </Card>
            <Card title="Categories" hint="Used by the tour filters.">
              <Categories value={tour.categories} onChange={(v) => set({ categories: v })} all={cats} setAll={setCats} />
            </Card>
          </div>
        </div>
      )}

      {/* ------------ PHOTOS ------------ */}
      {tab === "photos" && (
        <div className="grid grid-cols-1 gap-5">
          <Card title="Cover photo" hint="The big photo at the top of the tour page and on tour cards. Landscape works best.">
            <ImageField value={tour.hero} onChange={(v) => set({ hero: v })} />
          </Card>
          <Card title={`Gallery${tour.gallery.length ? ` (${tour.gallery.length})` : ""}`} hint="Drag to reorder. The first photos show first on the tour page.">
            <GalleryField value={tour.gallery} onChange={(v) => set({ gallery: v })} />
          </Card>
          <Card title="Route map picture" hint="Optional. Only shown if the interactive route map isn't set up yet.">
            <ImageField value={tour.mapImage} onChange={(v) => set({ mapImage: v })} ratio="aspect-[4/3]" />
          </Card>
        </div>
      )}

      {/* ------------ ITINERARY ------------ */}
      {tab === "itinerary" && <Itinerary days={tour.itinerary} onChange={(v) => set({ itinerary: v })} />}

      {/* ------------ ROUTE ------------ */}
      {tab === "route" && (
        <RouteBuilder
          route={tour.route}
          onChange={(r) => setTour((t) => ({ ...t, route: r }))}
          itinerary={tour.itinerary}
          onUseStats={(s) => {
            set({ distanceKm: s.distanceKm, ...(s.maxAltitudeFt ? { maxAltitudeFt: s.maxAltitudeFt } : {}) });
            setToast("Distance and highest point updated in Basics.");
            setTimeout(() => setToast(""), 3000);
          }}
        />
      )}

      {/* ------------ PRICES ------------ */}
      {tab === "prices" && <Prices prices={tour.prices} onChange={(p) => set({ prices: p })} />}

      {/* ------------ DATES ------------ */}
      {tab === "dates" && <Dates departures={tour.departures} nights={tour.nights} onChange={(d) => set({ departures: d })} errors={errors?.fields ?? {}} />}

      {/* ------------ DETAILS ------------ */}
      {tab === "details" && (
        <div className="grid grid-cols-1 gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card title="Included">
              <ListEditor items={tour.inclusions} onChange={(v) => set({ inclusions: v })} placeholder="Fuel for the whole ride" />
            </Card>
            <Card title="Not included">
              <ListEditor items={tour.exclusions} onChange={(v) => set({ exclusions: v })} placeholder="Flights to and from Leh" />
            </Card>
          </div>
          <Card title="Questions riders ask" hint="Shown on the tour page and to Google as FAQs.">
            <Faqs value={tour.faqs} onChange={(v) => set({ faqs: v })} />
          </Card>
        </div>
      )}

      {/* ------------ SEO ------------ */}
      {tab === "seo" && <Seo tour={tour} onChange={(seo) => set({ seo })} />}

      {id && <DangerZone id={id} title={tour.title} />}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1C2226] px-5 py-3 text-sm font-semibold text-white shadow-2xl" role="status">
          <Check className="size-4 text-[#F4B223]" /> {toast}
        </div>
      )}
    </div>
  );
}

/* ---------------- parts ---------------- */

function Categories({ value, onChange, all, setAll }: { value: string[]; onChange: (v: string[]) => void; all: CategoryRecord[]; setAll: React.Dispatch<React.SetStateAction<CategoryRecord[]>> }) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const rename = (c: CategoryRecord, next: string) => {
    if (!next.trim() || next.trim() === c.name) return;
    start(async () => {
      const res = await renameCategory(c.id, next);
      setError(res.ok ? "" : res.error);
      if (res.ok) setAll((x) => x.map((y) => (y.id === c.id ? { ...y, name: res.name } : y)));
    });
  };
  const remove = (c: CategoryRecord) =>
    start(async () => {
      const res = await deleteCategory(c.id);
      setError(res.ok ? "" : `${c.name}: ${res.error}`);
      if (!res.ok) return;
      setAll((x) => x.filter((y) => y.id !== c.id));
      if (value.includes(c.id)) onChange(value.filter((v) => v !== c.id));
    });
  const add = () =>
    start(async () => {
      const res = await createCategory(name);
      if (res.ok) {
        if (!all.some((c) => c.id === res.category.id)) setAll((x) => [...x, { ...res.category, description: "", order: x.length }]);
        onChange([...new Set([...value, res.category.id])]);
        setName("");
      }
    });
  return (
    <div className="grid grid-cols-1 gap-3">
      {editing ? (
        <ul className="grid gap-2">
          {all.map((c) => (
            <li key={c.id} className="flex gap-2">
              <input defaultValue={c.name} aria-label={`Name of ${c.name}`} onBlur={(e) => rename(c, e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} className={`${inputCls} py-2`} />
              <button type="button" disabled={pending} onClick={() => remove(c)} aria-label={`Delete ${c.name}`} className="shrink-0 rounded-xl p-2.5 text-[#B42318] hover:bg-[#B42318]/10 disabled:opacity-40">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : all.length ? <Chips options={all.map((c) => ({ value: c.id, label: c.name }))} value={value} onChange={onChange} /> : <p className="text-sm text-[#1C2226]/55">No categories yet.</p>}
      <div className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), name.trim() && add())} placeholder="New category" className={`${inputCls} py-2`} />
        <button type="button" onClick={add} disabled={!name.trim() || pending} className="flex shrink-0 items-center gap-1 rounded-xl border border-[#1C2226]/15 px-3 text-sm font-semibold disabled:opacity-40">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Add
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#B42318]">
          {error}
        </p>
      )}
      {all.length > 0 && (
        <button type="button" onClick={() => (setEditing(!editing), setError(""))} className="justify-self-start text-sm font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">
          {editing ? "Done" : "Rename or delete categories"}
        </button>
      )}
    </div>
  );
}

function Prices({ prices, onChange }: { prices: TourInput["prices"]; onChange: (p: TourInput["prices"]) => void }) {
  const rows = [
    { key: "rider", label: "Rider", hint: "Riding their own motorcycle" },
    { key: "pillion", label: "Pillion", hint: "Sitting behind a rider" },
    { key: "seat", label: "Seat in support vehicle", hint: "Travelling in the backup car" },
    { key: "singleRoom", label: "Single room", hint: "Extra for a room of their own" },
  ] as const;
  const setCell = (row: (typeof rows)[number]["key"], cur: keyof Money, v: number | null) => onChange({ ...prices, [row]: { ...prices[row], [cur]: v } });
  return (
    <div className="grid grid-cols-1 gap-5">
      <Card title="Price per person" hint="Type the price for every currency you sell in. Leave a row empty to hide that option on the website.">
        <div className="grid gap-5 md:gap-3">
          <div className="hidden gap-3 text-sm font-semibold text-[#1C2226]/55 md:grid md:grid-cols-[11rem_repeat(4,minmax(0,1fr))]" aria-hidden>
            <span />
            {CURRENCIES.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.key} role="group" aria-label={r.label} className="grid grid-cols-2 items-center gap-2.5 md:grid-cols-[11rem_repeat(4,minmax(0,1fr))] md:gap-3">
              <div className="max-md:col-span-2">
                <span className="block font-bold">{r.label}</span>
                <span className="block text-sm text-[#1C2226]/55">{r.hint}</span>
              </div>
              {CURRENCIES.map((c) => (
                <div key={c} className={`${inputCls} flex items-center gap-1 !p-0`}>
                  <span className="pl-3 text-[#1C2226]/45">{SYMBOL[c]}</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={`${r.label} price in ${c}`}
                    value={prices[r.key][c] ?? ""}
                    onChange={(e) => setCell(r.key, c, e.target.value === "" ? null : Number(e.target.value))}
                    className="min-w-0 flex-1 bg-transparent py-2.5 pr-3 tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="pr-3 text-sm text-[#1C2226]/45 md:hidden">{c}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>
      <Card title="Deposit" hint="What riders pay to hold a seat. The rest is due before the tour.">
        <Num label="Deposit" suffix="% of the price" value={prices.depositPercent} onChange={(v) => onChange({ ...prices, depositPercent: v ?? 0 })} className="max-w-xs" />
        {prices.rider.GBP ? <p className="mt-3 text-sm text-[#1C2226]/60">A rider pays £{Math.round((prices.rider.GBP * prices.depositPercent) / 100).toLocaleString("en-GB")} to book, then £{Math.round(prices.rider.GBP * (1 - prices.depositPercent / 100)).toLocaleString("en-GB")}.</p> : null}
      </Card>
    </div>
  );
}

function Dates({ departures, nights, onChange, errors }: { departures: DepartureInput[]; nights: number; onChange: (d: DepartureInput[]) => void; errors: Record<string, string> }) {
  const set = (i: number, p: Partial<DepartureInput>) => onChange(departures.map((d, k) => (k === i ? { ...d, ...p } : d)));
  const add = () => {
    const last = departures.at(-1);
    const start = last ? addDays(last.startDate, 28) : new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
    onChange([...departures, departureSchema.parse({ startDate: start, endDate: addDays(start, nights), totalSeats: last?.totalSeats ?? 12 })]);
  };
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Card title="Departure dates" hint={`Each date is a group. The end date fills in from the ${nights} nights; change it if needed.`} action={<span className="whitespace-nowrap text-sm text-[#1C2226]/55">{departures.filter((d) => d.startDate >= today).length} upcoming</span>}>
      <div className="grid grid-cols-1 gap-2.5">
        {departures.map((d, i) => {
          const left = Math.max(0, d.totalSeats - d.bookedSeats - d.onlineSeats);
          const past = d.endDate < today;
          return (
            <div key={d._id ?? i} className={`grid grid-cols-2 items-end gap-3 rounded-2xl border p-3 sm:grid-cols-[1fr_1fr_6rem_6rem_9rem_auto] sm:p-4 ${past ? "border-[#1C2226]/5 bg-[#1C2226]/[0.02] opacity-60" : "border-[#1C2226]/10"}`}>
              <Field label="Starts" error={errors[`departures.${i}.startDate`]}>
                {(fid) => <input id={fid} type="date" value={d.startDate} onChange={(e) => set(i, { startDate: e.target.value, endDate: e.target.value ? addDays(e.target.value, nights) : d.endDate })} className={inputCls} />}
              </Field>
              <Field label="Ends" error={errors[`departures.${i}.endDate`]}>
                {(fid) => <input id={fid} type="date" value={d.endDate} min={d.startDate} onChange={(e) => set(i, { endDate: e.target.value })} className={inputCls} />}
              </Field>
              <Num label="Seats" value={d.totalSeats} onChange={(v) => set(i, { totalSeats: v ?? 0 })} />
              <Num label="Booked" value={d.bookedSeats} onChange={(v) => set(i, { bookedSeats: v ?? 0 })} />
              <Select
                label="Status"
                value={d.status}
                onChange={(v) => set(i, { status: v })}
                options={[
                  { value: "open", label: "Open" },
                  { value: "guaranteed", label: "Guaranteed" },
                  { value: "sold_out", label: "Sold out" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
              />
              <button type="button" onClick={() => window.confirm("Delete this date?") && onChange(departures.filter((_, k) => k !== i))} className="mb-1 justify-self-end rounded-lg p-2 text-[#B42318] hover:bg-[#B42318]/10" aria-label="Delete date">
                <Trash2 className="size-4" />
              </button>
              <p className={`col-span-2 -mt-1 text-sm sm:col-span-6 ${left <= 3 && d.status === "open" ? "font-semibold text-[#B42318]" : "text-[#1C2226]/55"}`}>
                {past ? "Finished" : d.status === "cancelled" ? "Hidden from the website" : d.status === "sold_out" || left === 0 ? "Shown as sold out" : `${left} seat${left === 1 ? "" : "s"} left`}
                {d.onlineSeats > 0 && `, ${d.onlineSeats} booked on the website`}
              </p>
            </div>
          );
        })}
        <button type="button" onClick={add} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1C2226]/15 py-4 text-sm font-semibold hover:border-[#1C2226]/40">
          <Plus className="size-4" /> Add a date
        </button>
      </div>
    </Card>
  );
}

function Faqs({ value, onChange }: { value: TourInput["faqs"]; onChange: (v: TourInput["faqs"]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {value.map((f, i) => (
        <div key={i} className="grid gap-2 rounded-2xl border border-[#1C2226]/10 p-4">
          <div className="flex gap-2">
            <input value={f.q} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} placeholder="Question" className={`${inputCls} font-semibold`} aria-label="Question" />
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="shrink-0 rounded-lg p-2 text-[#B42318] hover:bg-[#B42318]/10" aria-label="Delete question">
              <Trash2 className="size-4" />
            </button>
          </div>
          <textarea rows={3} value={f.a} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)))} placeholder="Answer" className={inputCls} aria-label="Answer" />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { q: "", a: "" }])} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1C2226]/15 py-4 text-sm font-semibold hover:border-[#1C2226]/40">
        <Plus className="size-4" /> Add a question
      </button>
    </div>
  );
}

function DangerZone({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [problem, setProblem] = useState("");
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B42318]/20 p-5">
      <div>
        <p className="font-bold">Delete this tour</p>
        <p className="text-sm text-[#1C2226]/60">Removes the tour, its dates and its photos. This can&apos;t be undone.</p>
        {problem && <p role="alert" className="mt-2 font-semibold text-[#B42318]">{problem}</p>}
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          window.confirm(`Delete “${title}” and all its dates? This can't be undone.`) &&
          start(async () => {
            setProblem("");
            const res = await deleteTour(id).catch(() => ({ ok: false as const, error: "The tour was not deleted. Check your connection and try again." }));
            if (res.ok) router.replace("/admin/tours");
            else setProblem(res.error);
          })
        }
        className="flex items-center gap-2 rounded-xl border border-[#B42318]/30 px-4 py-2.5 text-sm font-semibold text-[#B42318] hover:bg-[#B42318]/5"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Delete tour
      </button>
    </div>
  );
}
