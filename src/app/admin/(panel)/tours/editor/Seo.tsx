"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import type { TourInput } from "@/lib/tours/schema";
import { Area, Card, ListEditor, Text, Toggle } from "./fields";
import { ImageField } from "./ImageFields";

const SITE = "royalbikers.com";
const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export const seoTitle = (t: TourInput) => t.seo.metaTitle || `${t.title} | Royal Bikers`;
export const seoDescription = (t: TourInput) => t.seo.metaDescription || t.summary || strip(t.overview).slice(0, 158);

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      {ok ? <CircleCheck className="mt-0.5 size-[18px] shrink-0 text-[#1E3B34]" /> : <CircleAlert className="mt-0.5 size-[18px] shrink-0 text-[#C27C0E]" />}
      <span className={ok ? "text-[#1C2226]/70" : ""}>{children}</span>
    </li>
  );
}

export default function Seo({ tour, onChange }: { tour: TourInput; onChange: (seo: TourInput["seo"]) => void }) {
  const seo = tour.seo;
  const set = (p: Partial<TourInput["seo"]>) => onChange({ ...seo, ...p });
  const title = seoTitle(tour);
  const desc = seoDescription(tour);
  const kw = seo.focusKeyword.trim().toLowerCase();
  const has = (s: string) => !!kw && s.toLowerCase().includes(kw);
  const firstPara = strip(tour.overview).slice(0, 300);
  const missingAlt = [tour.hero, ...tour.gallery].filter((i) => i && !i.alt.trim()).length;

  return (
    <div className="grid grid-cols-1 gap-5">
      <Card title="Search result" hint="How this tour shows up on Google. Leave a box empty to use the tour name and summary.">
        <div className="grid grid-cols-1 gap-5">
          <Text label="Meta title" value={seo.metaTitle} onChange={(v) => set({ metaTitle: v })} placeholder={`${tour.title} | Royal Bikers`} max={60} hint="Up to 60 characters shows in full on Google." />
          <Area label="Meta description" value={seo.metaDescription} onChange={(v) => set({ metaDescription: v })} placeholder={tour.summary} max={160} rows={3} hint="Up to 160 characters. Say where, how long, and why ride it." />

          <div className="rounded-2xl border border-[#1C2226]/10 bg-[#FAFAF9] p-5">
            <p className="mb-3 text-xs font-semibold text-[#1C2226]/50">Google preview</p>
            <div className="max-w-[600px] font-[arial,sans-serif]">
              <div className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-full border border-[#dadce0] bg-white text-[10px] font-bold text-[#EF7F1A]">RB</span>
                <span className="leading-tight">
                  <span className="block text-sm text-[#202124]">Royal Bikers</span>
                  <span className="block text-xs text-[#4d5156]">
                    https://{SITE} › tours › {tour.slug}
                  </span>
                </span>
              </div>
              <p className="mt-2 truncate text-xl leading-snug text-[#1a0dab]">{title}</p>
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#4d5156]">{desc}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Focus keyword" hint="The phrase people type into Google that this page should rank for.">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Text label="Keyword" value={seo.focusKeyword} onChange={(v) => set({ focusKeyword: v })} placeholder="leh ladakh motorcycle tour" />
          <ul className="grid gap-2 text-[15px]">
            {kw ? (
              <>
                <Check ok={has(title)}>Keyword in the meta title</Check>
                <Check ok={has(desc)}>Keyword in the meta description</Check>
                <Check ok={has(tour.slug.replace(/-/g, " "))}>Keyword in the page address</Check>
                <Check ok={has(firstPara)}>Keyword early in the overview</Check>
              </>
            ) : (
              <Check ok={false}>Add a keyword to see checks</Check>
            )}
            <Check ok={title.length >= 30 && title.length <= 60}>Title is 30 to 60 characters ({title.length})</Check>
            <Check ok={desc.length >= 120 && desc.length <= 160}>Description is 120 to 160 characters ({desc.length})</Check>
            <Check ok={strip(tour.overview).split(" ").length >= 150}>Overview has 150+ words ({strip(tour.overview) ? strip(tour.overview).split(" ").length : 0})</Check>
            <Check ok={missingAlt === 0}>{missingAlt ? `${missingAlt} photo${missingAlt > 1 ? "s need" : " needs"} a description` : "Every photo has a description"}</Check>
          </ul>
        </div>
      </Card>

      <Card title="Share image" hint="Shown when the link is shared on WhatsApp, Facebook or X. Leave empty to use the cover photo.">
        <ImageField folder="seo" value={seo.ogImage} onChange={(v) => set({ ogImage: v })} ratio="aspect-[1200/630]" />
      </Card>

      <Card title="Advanced">
        <div className="grid grid-cols-1 gap-5">
          <ListEditor items={seo.oldUrls} onChange={(v) => set({ oldUrls: v })} placeholder="/upcoming-tours/ultimate-himalayan-adventure/" addLabel="Add old link" />
          <p className="-mt-2 text-sm text-[#1C2226]/55">Old website links for this tour. Visitors and Google are sent to this page, so rankings carry over.</p>
          <Text label="Canonical link" value={seo.canonical} onChange={(v) => set({ canonical: v })} placeholder={`https://${SITE}/tours/${tour.slug}`} hint="Only change this if the same tour lives at another address." />
          <Toggle label="Hide from Google" hint="The page still works, but search engines are asked not to list it." checked={seo.noindex} onChange={(v) => set({ noindex: v })} />
        </div>
      </Card>
    </div>
  );
}
