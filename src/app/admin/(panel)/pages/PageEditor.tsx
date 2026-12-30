"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import type { PageInput, PageKind } from "@/lib/pages/schema";
import BodyEditor from "../blog/BodyEditor";
import { Area, Card, Text, inputCls } from "../tours/editor/fields";
import { savePage } from "./actions";

export default function PageEditor({ slug, kind, initial }: { slug: string; kind: PageKind; initial: PageInput }) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [round, setRound] = useState(0); // a new number gives the text editor a fresh start
  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const set = (p: Partial<PageInput>) => {
    setD((x) => ({ ...x, ...p }));
    setError("");
    setFields({});
    setLeaving(false);
  };

  // Next.js keeps a page's state when you leave it: drop changes the admin chose not to save
  const drop = useRef<PageInput | null>(null);
  useLayoutEffect(
    () => () => {
      if (!drop.current) return;
      setD(drop.current);
      setFields({});
      setError("");
      setLeaving(false);
      setRound((n) => n + 1);
      drop.current = null;
    },
    [],
  );

  const save = async () => {
    if (busy || !dirty) return;
    setBusy(true);
    setError("");
    const sent = d;
    try {
      const res = await savePage(slug, sent);
      setFields(res.ok ? {} : res.fields);
      if (res.ok) {
        setSaved(sent);
        setToast("Saved. The website is updated.");
        setTimeout(() => setToast(""), 3500);
      } else setError(res.error);
    } catch {
      setError("Not saved. Check your connection and try again.");
    }
    setBusy(false);
  };
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "s") return;
      e.preventDefault();
      saveRef.current();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="sticky top-14 z-30 -mx-4 -mt-6 mb-5 border-b border-[#1C2226]/10 bg-[#F3F4F2] px-4 py-2.5 sm:-mx-8 sm:mb-6 sm:mt-0 sm:px-8 lg:-mx-12 lg:top-0 lg:px-12">
        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/admin/pages"
            aria-label="All pages"
            onClick={(e) => {
              if (!dirty) return;
              e.preventDefault();
              setLeaving(true);
            }}
            className="flex shrink-0 items-center gap-1 rounded-lg py-2.5 pr-2 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]"
          >
            <ArrowLeft className="size-5 sm:size-4" /> <span className="max-sm:hidden">Pages</span>
          </Link>
          <h1 className="min-w-0 flex-1 truncate font-bold leading-tight sm:text-2xl">{d.title || "Untitled page"}</h1>
          <a href={`/${slug}`} target="_blank" aria-label="View on the website" className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#1C2226]/5">
            <ExternalLink className="size-4" /> <span className="max-sm:hidden">View</span>
          </a>
          <button type="button" onClick={save} disabled={busy || !dirty} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-black disabled:opacity-40 sm:px-5">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} {busy ? "Saving" : "Save"}
          </button>
        </div>
        {leaving && (
          <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4B223]/25 py-1.5 pl-4 pr-1.5 text-sm font-semibold">
            Your changes are not saved.
            <button
              type="button"
              onClick={() => {
                drop.current = saved;
                router.push("/admin/pages");
              }}
              className="rounded-lg bg-white px-3 py-2 hover:bg-[#1C2226]/5"
            >
              Leave without saving
            </button>
          </div>
        )}
        {error && <p role="alert" className="mt-2 rounded-xl bg-[#B42318]/10 px-4 py-2.5 text-sm font-semibold text-[#B42318]">{error}</p>}
      </div>

      <div className="grid grid-cols-1 gap-5">
        <Card>
          <div className="grid grid-cols-1 gap-5">
            <Text label="Title" value={d.title} onChange={(title) => set({ title })} error={fields.title} />
            <Area label="Short introduction" value={d.intro} onChange={(intro) => set({ intro })} rows={2} max={500} error={fields.intro} />
          </div>
        </Card>
        {kind === "faqs" ? (
          <Card title="Questions" hint="Questions with the same topic are shown together.">
            <Questions words={QUESTION} value={d.faqs} onChange={(v) => set({ faqs: v })} fields={fields} />
          </Card>
        ) : (
          <div>
            <BodyEditor key={round} value={d.body} onChange={(body) => set({ body })} />
            {fields.body && <p className="mt-2 text-sm font-medium text-[#B42318]">{fields.body}</p>}
          </div>
        )}
        {kind === "about" && (
          <Card title="Milestones" hint="Shown on the page in this order. The team comes from the Team tab.">
            <Questions words={MILESTONE} value={d.faqs} onChange={(v) => set({ faqs: v })} fields={fields} />
          </Card>
        )}
        <Card title="Google" hint="Optional. Without these, the title and introduction are used.">
          <div className="grid grid-cols-1 gap-5">
            <Text label="Meta title" value={d.metaTitle} onChange={(metaTitle) => set({ metaTitle })} error={fields.metaTitle} />
            <Area label="Meta description" value={d.metaDescription} onChange={(metaDescription) => set({ metaDescription })} rows={2} max={320} error={fields.metaDescription} />
          </div>
        </Card>
      </div>
      {toast && <p role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1E3B34] px-5 py-3 text-sm font-bold text-white shadow-xl">{toast}</p>}
    </div>
  );
}

type Words = { group: string; q: string; a: string; one: string };
const QUESTION: Words = { group: "Topic", q: "Question", a: "Answer", one: "question" };
const MILESTONE: Words = { group: "Date, such as June 2017", q: "What happened", a: "A few words about it", one: "milestone" };

function Questions({ words, value, onChange, fields }: { words: Words; value: PageInput["faqs"]; onChange: (v: PageInput["faqs"]) => void; fields: Record<string, string> }) {
  const edit = (i: number, p: Partial<PageInput["faqs"][number]>) => onChange(value.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const move = (i: number, by: number) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const icon = "rounded-lg p-2.5 hover:bg-[#1C2226]/5 disabled:opacity-25";
  return (
    <div className="grid grid-cols-1 gap-3">
      <datalist id="faq-topics">
        {[...new Set(value.map((f) => f.group).filter(Boolean))].map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>
      {value.map((f, i) => (
        <div key={i} className="grid grid-cols-1 gap-2 rounded-2xl border border-[#1C2226]/10 p-3 sm:p-4">
          <div className="flex items-center gap-1">
            <input list="faq-topics" value={f.group} onChange={(e) => edit(i, { group: e.target.value })} placeholder={words.group} aria-label={`${words.group} (${i + 1})`} className={`${inputCls} max-w-64 py-2 text-sm`} />
            <span className="ml-auto flex">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up" className={icon}><ArrowUp className="size-4" /></button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className={icon}><ArrowDown className="size-4" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label={`Delete ${words.one}`} className="rounded-lg p-2.5 text-[#B42318] hover:bg-[#B42318]/10"><Trash2 className="size-4" /></button>
            </span>
          </div>
          <textarea rows={1} value={f.q} onChange={(e) => edit(i, { q: e.target.value.replace(/\n/g, " ") })} placeholder={words.q} aria-label={`${words.q} (${i + 1})`} className={`${inputCls} field-sizing-content resize-none font-semibold`} />
          <textarea rows={2} value={f.a} onChange={(e) => edit(i, { a: e.target.value })} placeholder={words.a} aria-label={`${words.a} (${i + 1})`} className={`${inputCls} field-sizing-content`} />
          {(fields[`faqs.${i}.q`] || fields[`faqs.${i}.a`]) && <p className="text-sm font-medium text-[#B42318]">{fields[`faqs.${i}.q`] ?? fields[`faqs.${i}.a`]}</p>}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { group: words === QUESTION ? (value.at(-1)?.group ?? "") : "", q: "", a: "" }])} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1C2226]/20 py-4 text-sm font-semibold hover:border-[#1C2226]/45">
        <Plus className="size-4" /> Add a {words.one}
      </button>
    </div>
  );
}
