"use client";

import Image from "@/components/Image";
import { CircleAlert, CircleCheck } from "lucide-react";
import { metaDescription, metaTitle, plain, wordCount, type PostInput } from "@/lib/blog/schema";
import { thumb } from "@/lib/images";
import { Area, Card, Text, Toggle } from "../tours/editor/fields";
import { ImageField } from "../tours/editor/ImageFields";
import TagInput from "./TagInput";

export function seoChecks(p: PostInput) {
  const kw = p.seo.focusKeyword.trim().toLowerCase();
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const has = (s: string) => !!kw && norm(s).includes(norm(kw));
  const title = metaTitle(p);
  const desc = metaDescription(p);
  const text = plain(p.body);
  const words = wordCount(p.body);
  const heads = [...p.body.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map((m) => plain(m[1]));
  const links = [...p.body.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const imgs = [...p.body.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
  const noAlt = imgs.filter((i) => !/alt="[^"]+"/.test(i)).length + (p.cover && !p.cover.alt.trim() ? 1 : 0);
  return [
    { ok: !!kw, label: kw ? "Main keyword is set" : "Add a main keyword" },
    { ok: has(title), label: "Main keyword is in the meta title" },
    { ok: has(desc), label: "Main keyword is in the meta description" },
    { ok: has(p.slug), label: "Main keyword is in the page address" },
    { ok: has(text.slice(0, 700)), label: "Main keyword is near the start of the post" },
    { ok: heads.some(has), label: "Main keyword is in a heading" },
    { ok: title.length >= 30 && title.length <= 60, label: `Meta title is 30 to 60 characters (now ${title.length})` },
    { ok: desc.length >= 110 && desc.length <= 160, label: `Meta description is 110 to 160 characters (now ${desc.length})` },
    { ok: words >= 600, label: `Post has 600 words or more (now ${words})` },
    { ok: links.some((l) => l.startsWith("/") || /royalbikers\.com/.test(l)), label: "Post links to a tour or another page of this site" },
    { ok: !!p.cover && !noAlt, label: !p.cover ? "Add a cover photo" : noAlt ? `${noAlt} photo${noAlt > 1 ? "s need" : " needs"} a description` : "Every photo has a description" },
    { ok: p.faqs.length >= 3, label: "Post has 3 or more FAQs" },
  ];
}

export default function BlogSeo({ post, onChange, err, site }: { post: PostInput; onChange: (p: Partial<PostInput["seo"]>) => void; err: (k: string) => string | undefined; site: string }) {
  const seo = post.seo;
  const checks = seoChecks(post);
  const good = checks.filter((c) => c.ok).length;
  const share = seo.ogImage ?? post.cover;
  const host = site.replace(/^https?:\/\//, "");
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="grid grid-cols-1 gap-5">
        <Card title="Keywords">
          <div className="grid grid-cols-1 gap-5">
            <Text label="Main keyword" value={seo.focusKeyword} onChange={(v) => onChange({ focusKeyword: v })} error={err("seo.focusKeyword")} placeholder="ladakh motorcycle tour" hint="The one phrase this post should be found for on Google." />
            <TagInput label="Other keywords" value={seo.keywords} onChange={(v) => onChange({ keywords: v })} error={err("seo.keywords")} placeholder="Type one and press Enter" hint="Related phrases, up to 20. They go into the article schema." />
          </div>
        </Card>
        <Card title="Search result" hint="Leave a box empty to use the post's title and summary.">
          <div className="grid grid-cols-1 gap-5">
            <Text label="Meta title" value={seo.metaTitle} onChange={(v) => onChange({ metaTitle: v })} error={err("seo.metaTitle")} placeholder={`${post.title || "Post title"} | Royal Bikers`} max={60} />
            <Area label="Meta description" value={seo.metaDescription} onChange={(v) => onChange({ metaDescription: v })} error={err("seo.metaDescription")} placeholder={post.excerpt} max={160} rows={3} />
            <div className="rounded-2xl border border-[#1C2226]/10 bg-[#FAFAF9] p-5">
              <p className="mb-3 text-sm font-semibold text-[#1C2226]/60">Google preview</p>
              <div className="max-w-[600px] font-[arial,sans-serif]">
                <p className="text-sm text-[#202124]">Royal Bikers</p>
                <p className="truncate text-xs text-[#4d5156]">{`https://${host} › blog › ${post.slug}`}</p>
                <p className="mt-2 truncate text-xl leading-snug text-[#1a0dab]">{metaTitle(post)}</p>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#4d5156]">{metaDescription(post)}</p>
              </div>
            </div>
          </div>
        </Card>
        <Card title="Share image" hint="Shown when the link is sent on WhatsApp or Facebook. Empty: the cover photo is used.">
          <ImageField value={seo.ogImage} onChange={(ogImage) => onChange({ ogImage })} folder="blog" ratio="aspect-[1200/630]" />
          {share && (
            <div className="mt-5 max-w-sm overflow-hidden rounded-2xl border border-[#1C2226]/10 bg-[#FAFAF9]">
              <Image src={thumb(share.url, 700)} width={900} height={675} sizes="600px" alt="" className="aspect-[1200/630] w-full object-cover" />
              <div className="p-3.5">
                <p className="line-clamp-2 font-bold leading-snug">{metaTitle(post)}</p>
                <p className="mt-1 text-sm text-[#1C2226]/60">{host}</p>
              </div>
            </div>
          )}
        </Card>
        <Card title="Advanced">
          <div className="grid grid-cols-1 gap-5">
            <Text label="Canonical link" value={seo.canonical} onChange={(v) => onChange({ canonical: v })} error={err("seo.canonical")} placeholder="https://" hint="Only if this same post was first published on another website." />
            <Toggle label="Hide from Google" hint="People with the link can still read the post." checked={seo.noindex} onChange={(noindex) => onChange({ noindex })} />
          </div>
        </Card>
      </div>
      <div className="lg:sticky lg:top-32">
        <Card title="SEO check">
          <p className="text-3xl font-bold tabular-nums">
            {good} <span className="text-lg text-[#1C2226]/55">of {checks.length}</span>
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1C2226]/10">
            <div className="h-full rounded-full bg-[#1E3B34] transition-[width]" style={{ width: `${(good / checks.length) * 100}%` }} />
          </div>
          <ul className="mt-5 grid gap-2.5 text-[15px]">
            {[...checks].sort((a, b) => Number(a.ok) - Number(b.ok)).map((c) => (
              <li key={c.label} className="flex gap-2.5">
                {c.ok ? <CircleCheck aria-label="Done" className="mt-0.5 size-[18px] shrink-0 text-[#1E3B34]" /> : <CircleAlert aria-label="To do" className="mt-0.5 size-[18px] shrink-0 text-[#C27C0E]" />}
                <span className={c.ok ? "text-[#1C2226]/65" : ""}>{c.label}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
