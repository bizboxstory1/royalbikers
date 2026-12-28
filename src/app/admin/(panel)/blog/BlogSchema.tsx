"use client";

import { useMemo } from "react";
import { postJsonLd } from "@/lib/blog/jsonld";
import { parseCustomSchema, type Author, type PostInput } from "@/lib/blog/schema";
import { business } from "@/lib/business";
import type { Contact } from "@/lib/contact/schema";
import { Card, Field, Select, Toggle, inputCls } from "../tours/editor/fields";

/** Pick what Google is told about the post, and see the exact code. */
export default function BlogSchema({ post, by, onChange, err, site, contact }: { contact: Contact; post: PostInput; by: Author; onChange: (p: Partial<PostInput["schema"]>) => void; err: (k: string) => string | undefined; site: string }) {
  const s = post.schema;
  const badCustom = parseCustomSchema(s.custom) === null;
  const code = useMemo(() => postJsonLd(post, by, site, contact).map((b) => JSON.stringify(b, null, 2)).join("\n\n"), [post, by, site, contact]);
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
      <div className="grid grid-cols-1 gap-5">
        <Card title="Schema on this post" hint="Filled in for you from the post. Switch off what you don't want.">
          <div className="grid grid-cols-1 gap-6">
            <Select
              label="Article schema"
              value={s.article}
              onChange={(article) => onChange({ article })}
              options={[
                { value: "BlogPosting", label: "Blog post" },
                { value: "Article", label: "Article or guide" },
                { value: "NewsArticle", label: "News" },
                { value: "none", label: "None" },
              ]}
            />
            <Toggle label="FAQ schema" hint={post.faqs.length ? `Uses the ${post.faqs.length} questions from the FAQs tab.` : "Add questions in the FAQs tab first."} checked={s.faq} onChange={(faq) => onChange({ faq })} />
            <Toggle label="Business schema" hint={`${business.name}: address, phone, email and social pages.`} checked={s.business} onChange={(v) => onChange({ business: v })} />
            <Toggle label="Breadcrumb schema" hint="Home, Blog, this post." checked={s.breadcrumb} onChange={(breadcrumb) => onChange({ breadcrumb })} />
          </div>
        </Card>
        <Card title="Your own schema" hint="For anything else, such as a video, event or how-to. Paste the JSON-LD code.">
          <Field label="JSON-LD" error={err("schema.custom") ?? (badCustom ? "This isn't valid schema JSON. Check for a missing comma, quote or @type." : undefined)}>
            {(id) => <textarea id={id} rows={9} spellCheck={false} value={s.custom} onChange={(e) => onChange({ custom: e.target.value })} placeholder={'{\n  "@type": "VideoObject",\n  "name": "Riding Umling La"\n}'} className={`${inputCls} resize-y font-mono text-sm`} />}
          </Field>
        </Card>
      </div>
      <Card title="Code on the page" hint="Exactly what search engines will read.">
        <pre tabIndex={0} aria-label="Schema code" className="max-h-[36rem] overflow-auto rounded-xl bg-[#1C2226] p-4 text-[13px] leading-relaxed text-white/90">{code || "No schema is switched on."}</pre>
      </Card>
    </div>
  );
}
