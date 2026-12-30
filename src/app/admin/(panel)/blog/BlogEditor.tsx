"use client";

import Image from "@/components/Image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ExternalLink, Loader2, Plus, Trash2, TriangleAlert } from "lucide-react";
import { isUploading, useUploading } from "../tours/editor/upload";
import { authorOf, readMinutes, wordCount, type AuthorOption, type PostInput } from "@/lib/blog/schema";
import { initials } from "@/lib/people/schema";
import { slugify } from "@/lib/tours/schema";
import { Area, Card, Chips, Field, Select, Text, Toggle, inputCls } from "../tours/editor/fields";
import { ImageField } from "../tours/editor/ImageFields";
import { deletePost, savePost } from "./actions";
import BodyEditor from "./BodyEditor";
import BlogSchema from "./BlogSchema";
import type { Contact } from "@/lib/contact/schema";
import BlogSeo, { seoChecks } from "./BlogSeo";
import TagInput from "./TagInput";

const TABS = [
  { key: "write", label: "Write" },
  { key: "faqs", label: "FAQs" },
  { key: "seo", label: "SEO" },
  { key: "schema", label: "Schema" },
] as const;
type TabKey = (typeof TABS)[number]["key"];
const tabOf = (field: string): TabKey => (field.startsWith("faqs") ? "faqs" : field.startsWith("seo") ? "seo" : field.startsWith("schema") ? "schema" : "write");

type Props = { id: string | null; initial: PostInput; authors: AuthorOption[]; tours: { slug: string; name: string }[]; categories: string[]; site: string; contact: Contact };

export default function BlogEditor({ id, initial, authors, tours, categories, site, contact }: Props) {
  const router = useRouter();
  const [post, setPost] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<TabKey>("write");
  const [errors, setErrors] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const [toast, setToast] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [round, setRound] = useState(0); // a new number gives the text editor a fresh start
  const [pending, start] = useTransition();
  const uploading = useUploading();
  const slugTouched = useRef(!!id);
  const dirty = useMemo(() => JSON.stringify(post) !== JSON.stringify(saved), [post, saved]);
  const set = (p: Partial<PostInput>) => {
    setPost((x) => ({ ...x, ...p }));
    setLeaving(false);
  };
  const err = (k: string) => errors?.fields[k];
  const by = useMemo(() => authorOf(post, authors), [post, authors]);
  const live = saved.status === "published" && !!id;

  // Next.js keeps a page's state when you leave it: go back to what was last saved
  const reset = useRef<PostInput | null>(null);
  useLayoutEffect(
    () => () => {
      if (!reset.current) return;
      setPost(reset.current);
      setSaved(reset.current);
      setTab("write");
      setErrors(null);
      setLeaving(false);
      setToast("");
      setRound((n) => n + 1);
      if (!id) slugTouched.current = false;
      reset.current = null;
    },
    [id],
  );

  const save = () => {
    if (isUploading()) return;
    if (pending || (!dirty && id)) return;
    start(async () => {
      const sent = post;
      try {
        const res = await savePost(id, sent);
        if (!res.ok) {
          setErrors({ message: res.error, fields: res.fields });
          const bad = Object.keys(res.fields)[0];
          if (bad) setTab(tabOf(bad));
          window.scrollTo({ top: 0 });
          return;
        }
        setErrors(null);
        if (!id) {
          reset.current = initial;
          router.replace(`/admin/blog/${res.id}`);
          return;
        }
        setSaved(sent);
        setToast(sent.status === "published" ? "Saved. The website is updated." : "Saved as a draft.");
        setTimeout(() => setToast(""), 3500);
      } catch {
        setErrors({ message: "Not saved. Check your connection and try again.", fields: {} });
      }
    });
  };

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
  useEffect(() => {
    if (!dirty) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [dirty]);

  const checks = useMemo(() => seoChecks(post), [post]);
  const badge: Partial<Record<TabKey, string>> = { faqs: post.faqs.length ? String(post.faqs.length) : "", seo: `${checks.filter((c) => c.ok).length}/${checks.length}` };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="sticky top-14 z-30 -mx-4 -mt-6 mb-5 border-b border-[#1C2226]/10 bg-[#F3F4F2] px-4 pt-2.5 sm:-mx-8 sm:mb-6 sm:mt-0 sm:px-8 lg:-mx-12 lg:top-0 lg:px-12">
        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/admin/blog"
            aria-label="All posts"
            onClick={(e) => {
              if (!dirty) return;
              e.preventDefault();
              setLeaving(true);
            }}
            className="flex shrink-0 items-center gap-1 rounded-lg py-2.5 pr-2 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]"
          >
            <ArrowLeft className="size-5 sm:size-4" /> <span className="max-sm:hidden">Blog</span>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-bold leading-tight sm:text-2xl">{post.title || "New post"}</h1>
            <p className="text-xs text-[#1C2226]/65 sm:hidden">{live ? "Published" : "Draft"}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold max-sm:hidden ${live ? "bg-[#1E3B34] text-white" : "bg-[#1C2226]/10"}`}>{live ? "Published" : "Draft"}</span>
          {id && (
            <a href={live ? `/blog/${saved.slug}` : `/admin/preview/blog/${id}`} target="_blank" className="flex shrink-0 items-center gap-1.5 rounded-xl p-3 text-sm font-semibold hover:bg-[#1C2226]/5 sm:px-3 sm:py-2">
              <ExternalLink className="size-4" /> <span className="max-sm:sr-only">{live ? "View" : "Preview"}</span>
            </a>
          )}
          <button type="button" onClick={save} disabled={pending || uploading || (!dirty && !!id)} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-black disabled:opacity-40 sm:px-5">
            {pending || uploading ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {uploading ? "Uploading" : pending ? "Saving" : id ? (dirty ? "Save" : "Saved") : "Create"}
          </button>
        </div>
        <nav className="-mb-px mt-1.5 flex gap-1 overflow-x-auto [scrollbar-width:none] max-sm:-mx-4 max-sm:px-3 sm:mt-3" aria-label="Post sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setTab(t.key)} aria-current={tab === t.key} className={`relative flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-semibold transition ${tab === t.key ? "border-[#EF7F1A]" : "border-transparent text-[#1C2226]/65 hover:text-[#1C2226]"}`}>
              {t.label}
              {badge[t.key] && <span className="rounded-full bg-[#1C2226]/8 px-1.5 text-xs tabular-nums">{badge[t.key]}</span>}
              {errors && Object.keys(errors.fields).some((f) => tabOf(f) === t.key) && <span className="absolute right-0 top-1.5 size-2 rounded-full bg-[#B42318]" />}
            </button>
          ))}
        </nav>
        {leaving && (
          <div role="alert" className="mb-2 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBE6B4] py-1.5 pl-4 pr-1.5 text-sm font-semibold">
            Your changes are not saved.
            <button
              type="button"
              onClick={() => {
                reset.current = saved;
                router.push("/admin/blog");
              }}
              className="rounded-lg bg-white px-3 py-2 hover:bg-white/70"
            >
              Leave without saving
            </button>
          </div>
        )}
      </div>

      {errors && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#B42318]/25 bg-[#B42318]/5 p-4" role="alert">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[#B42318]" />
          <div>
            <p className="font-bold">{errors.message}</p>
            <ul className="mt-1 text-sm text-[#1C2226]/80">
              {[...new Set(Object.values(errors.fields))].slice(0, 6).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* stays mounted so undo history and the cursor survive a tab change */}
      <div hidden={tab !== "write"}>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid grid-cols-1 gap-5">
            <Card>
              <div className="grid grid-cols-1 gap-5">
                <Area label="Title" rows={2} value={post.title} error={err("title")} onChange={(v) => set({ title: v.replace(/\n/g, " "), ...(slugTouched.current ? {} : { slug: slugify(v).slice(0, 100).replace(/-+$/, "") }) })} placeholder="Ladakh or Spiti: which ride is right for you?" />
                <Text
                  label="Page address"
                  prefix="/blog/"
                  value={post.slug}
                  error={err("slug")}
                  onChange={(v) => {
                    slugTouched.current = true;
                    set({ slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
                  }}
                  hint={live && post.slug !== saved.slug ? "The old address will send people to this one." : undefined}
                />
                <Area label="Summary" value={post.excerpt} error={err("excerpt")} onChange={(excerpt) => set({ excerpt })} max={400} rows={3} hint="Shown on blog cards and under the title." />
              </div>
            </Card>
            <Card title="Cover photo">
              <ImageField value={post.cover} onChange={(cover) => set({ cover })} folder="blog" ratio="aspect-[16/10]" />
            </Card>
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <p className="text-lg font-bold">Post</p>
                <p className="text-sm tabular-nums text-[#1C2226]/65">
                  {wordCount(post.body)} words, {readMinutes(post.body)} min read
                </p>
              </div>
              <BodyEditor key={round} value={post.body} onChange={(body) => set({ body })} />
              {err("body") && <p className="mt-1.5 text-sm font-medium text-[#B42318]">{err("body")}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            <Card title="Publish">
              <div className="grid grid-cols-1 gap-5">
                <Toggle label="Published" hint={post.status === "published" ? "Visitors can read this post." : "Draft. Only you can see it."} checked={post.status === "published"} onChange={(v) => set({ status: v ? "published" : "draft" })} />
                <Field label="Date" error={err("date")}>
                  {(fid) => <input id={fid} type="date" value={post.date} onChange={(e) => set({ date: e.target.value })} className={inputCls} />}
                </Field>
              </div>
            </Card>
            <Card title="Author">
              <AuthorPicker post={post} authors={authors} onChange={(author) => set({ author })} />
              <div className="mt-5 flex items-center gap-3 border-t border-[#1C2226]/10 pt-4">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#1C2226] font-bold text-white">{by.photo ? <Image src={by.photo} width={48} height={48} alt="" className="size-full object-cover" /> : initials(by.name)}</span>
                <span className="min-w-0">
                  <span className="block font-bold">{by.name}</span>
                  <span className="block text-sm text-[#1C2226]/65">{by.role}</span>
                </span>
              </div>
            </Card>
            <Card title="Category and tags">
              <div className="grid grid-cols-1 gap-5">
                <Field label="Category" hint="Pick one you use already, or type a new one.">
                  {(fid) => (
                    <>
                      <input id={fid} list={`${fid}-list`} value={post.category} onChange={(e) => set({ category: e.target.value })} placeholder="Ride guides" className={inputCls} />
                      <datalist id={`${fid}-list`}>
                        {categories.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </>
                  )}
                </Field>
                <TagInput label="Tags" value={post.tags} onChange={(tags) => set({ tags })} placeholder="Ladakh, winter" />
              </div>
            </Card>
            <Card title="Tours to show" hint="Up to 3, at the end of the post.">
              <Chips options={tours.map((t) => ({ value: t.slug, label: t.name }))} value={post.tours} onChange={(v) => set({ tours: v.slice(-3) })} />
            </Card>
          </div>
        </div>
        {id && <DeletePost id={id} onGone={() => router.replace("/admin/blog")} />}
      </div>

      {tab === "faqs" && (
        <Card title="FAQs" hint="Shown at the end of the post, and used for the FAQ schema.">
          <Faqs value={post.faqs} onChange={(faqs) => set({ faqs })} err={err} />
        </Card>
      )}
      {tab === "seo" && <BlogSeo post={post} site={site} err={err} onChange={(p) => set({ seo: { ...post.seo, ...p } })} />}
      {tab === "schema" && <BlogSchema contact={contact} post={post} by={by} site={site} err={err} onChange={(p) => set({ schema: { ...post.schema, ...p } })} />}

      {toast && (
        <p role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1E3B34] px-5 py-3 text-sm font-bold text-white shadow-xl">
          {toast}
        </p>
      )}
    </div>
  );
}

function AuthorPicker({ post, authors, onChange }: { post: PostInput; authors: AuthorOption[]; onChange: (a: PostInput["author"]) => void }) {
  const a = post.author;
  const [custom, setCustom] = useState(!a.member && !!a.name);
  const value = a.member || (custom ? "custom" : "");
  return (
    <div className="grid grid-cols-1 gap-4">
      <Select
        label="Written by"
        value={value}
        onChange={(v) => {
          setCustom(v === "custom");
          onChange(v === "custom" ? { ...a, member: "" } : { member: v, name: "", role: "", about: "" });
        }}
        options={[{ value: "", label: "Royal Bikers" }, ...authors.map((m) => ({ value: m.id, label: m.name })), { value: "custom", label: "Someone else" }]}
      />
      {value === "custom" && (
        <>
          <Text label="Name" value={a.name} onChange={(name) => onChange({ ...a, name })} />
          <Text label="Role" value={a.role} onChange={(role) => onChange({ ...a, role })} placeholder="Guest rider" />
          <Area label="About them" value={a.about} onChange={(about) => onChange({ ...a, about })} max={400} rows={3} />
        </>
      )}
    </div>
  );
}

function Faqs({ value, onChange, err }: { value: PostInput["faqs"]; onChange: (v: PostInput["faqs"]) => void; err: (k: string) => string | undefined }) {
  const edit = (i: number, p: Partial<PostInput["faqs"][number]>) => onChange(value.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="grid grid-cols-1 gap-3">
      {value.map((f, i) => (
        <div key={i} className="grid grid-cols-1 gap-2 rounded-2xl border border-[#1C2226]/10 p-3 sm:p-4">
          <div className="flex items-start gap-1">
            <textarea rows={1} value={f.q} onChange={(e) => edit(i, { q: e.target.value.replace(/\n/g, " ") })} placeholder="Question" aria-label={`Question ${i + 1}`} className={`${inputCls} field-sizing-content resize-none font-semibold`} />
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up" className="rounded-lg p-2.5 hover:bg-[#1C2226]/5 disabled:opacity-25">
              <ArrowUp className="size-4" />
            </button>
            <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className="rounded-lg p-2.5 hover:bg-[#1C2226]/5 disabled:opacity-25">
              <ArrowDown className="size-4" />
            </button>
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Delete question" className="rounded-lg p-2.5 text-[#B42318] hover:bg-[#B42318]/10">
              <Trash2 className="size-4" />
            </button>
          </div>
          <textarea rows={2} value={f.a} onChange={(e) => edit(i, { a: e.target.value })} placeholder="Answer" aria-label={`Answer ${i + 1}`} className={`${inputCls} field-sizing-content`} />
          {(err(`faqs.${i}.q`) || err(`faqs.${i}.a`)) && <p className="text-sm font-medium text-[#B42318]">{err(`faqs.${i}.q`) ?? err(`faqs.${i}.a`)}</p>}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { q: "", a: "" }])} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1C2226]/20 py-4 text-sm font-semibold hover:border-[#1C2226]/45">
        <Plus className="size-4" /> Add a question
      </button>
    </div>
  );
}

function DeletePost({ id, onGone }: { id: string; onGone: () => void }) {
  const [sure, setSure] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B42318]/20 p-5">
      <div>
        <p className="font-bold">Delete this post</p>
        <p className="text-sm text-[#1C2226]/65">To hide it for a while, switch off Published instead.</p>
      </div>
      {sure ? (
        <span className="flex gap-2 text-sm font-semibold">
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await deletePost(id);
                onGone();
              })
            }
            className="rounded-xl bg-[#B42318] px-4 py-2.5 text-white"
          >
            {pending ? "Deleting" : "Delete for good"}
          </button>
          <button type="button" onClick={() => setSure(false)} className="rounded-xl border border-[#1C2226]/20 bg-white px-4 py-2.5">
            Keep
          </button>
        </span>
      ) : (
        <button type="button" onClick={() => setSure(true)} className="flex items-center gap-2 rounded-xl border border-[#B42318]/30 px-4 py-2.5 text-sm font-semibold text-[#B42318] hover:bg-[#B42318]/5">
          <Trash2 className="size-4" /> Delete post
        </button>
      )}
    </div>
  );
}
