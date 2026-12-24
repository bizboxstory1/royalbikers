/* eslint-disable @typescript-eslint/no-require-imports */
/* One-time import of the posts from the old royalbikers.com. Skips posts that already exist.
   node --env-file=.env.local scripts/import-blog.cjs <folder with posts.json and pool.json> [--dry] */
const fs = require("fs");
const mongoose = require("mongoose");
const { v2: cloudinary } = require("cloudinary");

const dir = process.argv[2];
const dry = process.argv.includes("--dry");
const posts = JSON.parse(fs.readFileSync(`${dir}/old/posts.json`, "utf8"));
const pool = JSON.parse(fs.readFileSync(`${dir}/img/pool.json`, "utf8"));
const UP = "https://royalbikers.com/wp-content/uploads/";

// cover: a number is a photo we already have from the tours, a string is a photo from the old post
const META = {
  "royal-enfield-motorcycle-tours-india-from-uk": { cover: 43, alt: "Riders heading towards snowy mountains in Ladakh", cat: "Planning", kw: "Royal Enfield tours in India", keys: ["motorcycle tours india from uk", "india motorcycle tour cost", "royal enfield himalayan tour"], tags: ["Costs", "Visas", "UK riders"], tours: ["ultimate-himalayan-adventure", "rajasthan", "spellbound-spiti"] },
  "winter-motorcycle-tours-uk-riders": { cover: 9, alt: "Two Himalayans parked by the road in Rajasthan", cat: "Where to ride", kw: "winter motorcycle tours", keys: ["rajasthan motorcycle tour", "kerala motorcycle tour", "north east india motorcycle tour"], tags: ["Winter", "Rajasthan", "Kerala", "North-East India"], tours: ["rajasthan", "kerala", "northeast"] },
  "motorcycle-adventures-from-scotland-to-the-himalayas": { cover: 45, alt: "A rider beside a high lake in Ladakh", cat: "Where to ride", kw: "motorcycle adventures from Scotland", keys: ["himalayas motorcycle tour", "ladakh motorcycle tour", "spiti motorcycle tour"], tags: ["Ladakh", "Spiti", "UK riders"], tours: ["ultimate-himalayan-adventure", "spellbound-spiti", "epic-ladakh-adventure"] },
  "ladakh-vs-spiti-valley-motorcycle-tour": { cover: 21, alt: "Riders on a mountain road in Spiti with a snowy peak behind", cat: "Where to ride", kw: "Ladakh vs Spiti Valley", keys: ["ladakh motorcycle tour", "spiti valley motorcycle tour", "himalayan motorcycle tour"], tags: ["Ladakh", "Spiti"], tours: ["ultimate-himalayan-adventure", "spellbound-spiti"] },
  "abr-festival-2026": { cover: "2026/06/DSC00923-scaled.jpg", alt: "Royal Bikers group riding a tree-lined road in Ladakh", cat: "Bikes and events", kw: "ABR Festival 2026", keys: ["adventure bike festival uk", "ragley hall motorcycle festival"], tags: ["ABR Festival", "UK riders"], tours: ["ultimate-himalayan-adventure", "spellbound-spiti", "rajasthan"] },
  "riding-royal-enfield-india-himalayas": { cover: "2026/06/DSC01928-scaled.jpg", alt: "A rider on a Royal Enfield Himalayan under palm trees", cat: "Bikes and events", kw: "Royal Enfield in India", keys: ["royal enfield himalayan 450", "royal enfield history", "royal enfield tour india"], tags: ["Royal Enfield", "Himalayan 450"], tours: ["ultimate-himalayan-adventure", "rajasthan", "kerala"] },
  "riding-umling-la-royal-enfield-himalayan-uk-rider-guide": { cover: 34, alt: "Himalayan 450 beside the Umling La sign at 19,024 ft", cat: "Where to ride", author: { name: "Darren Waite", role: "Guest rider, UK", about: "A Midlands rider with more than forty years of touring in Scotland, Norway and across Europe." }, kw: "Umling La", keys: ["highest motorable road in the world", "umling la motorcycle", "ladakh motorcycle tour"], tags: ["Umling La", "Ladakh", "Himalayan 450"], tours: ["ultimate-himalayan-adventure"] },
  "uk-riders-motorcycle-tours-india-winter-escape": { cover: "2026/05/DSC07062-scaled.jpg", alt: "A rider on a desert road in Rajasthan", cat: "Where to ride", kw: "motorcycle tours in India", keys: ["rajasthan motorcycle tour", "kerala motorcycle tour", "winter motorcycle holiday"], tags: ["Winter", "Rajasthan", "Kerala"], tours: ["rajasthan", "kerala"] },
  "kerala-motorcycle-tour-for-uk-rider": { cover: "2026/05/DSC02014-scaled.jpg", alt: "Bikes on a winding road through Kerala tea estates", cat: "Where to ride", kw: "Kerala motorcycle tour", keys: ["munnar motorcycle ride", "south india motorcycle tour"], tags: ["Kerala", "Tea hills"], tours: ["kerala"] },
  "himalayan-motorcycle-tour-from-uk": { cover: "2026/03/IMG_9370-scaled.jpg", alt: "Motorcycles parked below snowy mountains in Ladakh", cat: "Planning", kw: "Himalayan motorcycle tour", keys: ["how difficult is a himalayan motorcycle tour", "best time to ride himalayas"], tags: ["Ladakh", "Preparation"], tours: ["ultimate-himalayan-adventure", "epic-ladakh-adventure", "spellbound-spiti"] },
  "best-motorcycle-tours-in-india-for-uk-riders-over-45": { cover: 46, alt: "A Himalayan 450 in front of a rock peak in Zanskar", cat: "Where to ride", kw: "best motorcycle tours in India", keys: ["motorcycle tours for over 50s", "guided motorcycle tours india"], tags: ["Over 45", "UK riders"], tours: ["rajasthan", "kerala", "ultimate-himalayan-adventure"] },
};
const PHOTOS = {
  "DSC05629": "A group of riders on a tree-lined road",
  "DSC02047": "Three riders in Royal Bikers shirts looking over the tea hills",
  "DSC02159": "Riders on a forest road in Kerala",
};

const dec = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&nbsp;|\u00a0/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<");
const plain = (h) => dec(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/ ([.,?!;:])/g, "$1").trim();
const TOURS = ["ultimate-himalayan-adventure", "epic-ladakh-adventure", "spellbound-spiti", "nepal", "bhutan", "northeast", "rajasthan", "kerala"];

/** old link → new page, or null when the new site has no such page yet */
function link(href) {
  let u;
  try { u = new URL(dec(href)); } catch { return null; }
  if (!/(^|\.)royalbikers\.com$/.test(u.hostname)) { u.searchParams.delete("utm_source"); return u.href; }
  const p = u.pathname.replace(/^\/|\/$/g, "");
  if (p === "") return "/tours";
  if (META[p]) return `/blog/${p}`;
  if (p.startsWith("kerala-by-motorcycle")) return "/blog/kerala-motorcycle-tour-for-uk-rider";
  const t = p.match(/^upcoming-tours\/(.+)$/);
  if (t && TOURS.includes(t[1])) return `/tours/${t[1]}`;
  if (/^(upcoming-tours|category-featured-tours|customise-my-tours)/.test(p)) return "/tours";
  return null;
}

function clean(html, photos) {
  let h = html.replace(/<(style|script|svg|button)[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/&nbsp;|\u00a0/g, " ");
  h = h.replace(/<img[^>]*src="([^"]+)"[^>]*>/g, (_, src) => {
    const key = Object.keys(PHOTOS).find((k) => src.includes(k));
    if (!key) return ""; // group photo with faces: left out on purpose
    photos.push(key);
    return `@@IMG:${key}@@`;
  });
  h = h.replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, t) => { const to = link(href); return to && plain(t) ? `<a href="${to.replace(/&/g, "&amp;")}">${t}</a>` : t; });
  h = h.replace(/<(\/?)(b|strong)(\s[^>]*)?>/g, "<$1strong>").replace(/<(\/?)(i|em)(\s[^>]*)?>/g, "<$1em>").replace(/<(\/?)h1(\s[^>]*)?>/g, "<$1h2>").replace(/<(\/?)h[4-6](\s[^>]*)?>/g, "<$1h3>");
  h = h.replace(/<br\s*\/?>/g, " ");
  h = h.replace(/<(\/?)(p|h2|h3|ul|ol|li|blockquote)(\s[^>]*)?>/g, "<$1$2>");
  h = h.replace(/<(?!\/?(p|h2|h3|ul|ol|li|blockquote|strong|em|a)\b)[^>]+>/g, ""); // div, span, section
  h = h.replace(/<(h[23])>([\s\S]*?)<\/\1>/g, (_, t, x) => { const img = x.match(/@@IMG:\w+@@/g)?.join("") ?? ""; const s = plain(x.replace(/@@IMG:\w+@@/g, "")); return img + (s ? `<${t}>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</${t}>` : ""); });
  h = h.replace(/<p>([\s\S]*?)<\/p>/g, (_, x) => { const img = x.match(/@@IMG:\w+@@/g)?.join("") ?? ""; const s = x.replace(/@@IMG:\w+@@/g, "").trim(); return img + (plain(s) ? `<p>${s}</p>` : ""); });
  return h.replace(/<(strong|em)>\s*<\/\1>/g, "").replace(/\s*\n\s*/g, "\n").trim();
}

(async () => {
  cloudinary.config({ cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
  const folder = `${process.env.CLOUDINARY_FOLDER || "royalbikers"}/blog`;
  const upload = async (path) => {
    const r = await cloudinary.uploader.upload(UP + path, { folder, public_id: path.split("/").pop().replace(/(-scaled)?\.jpg$/, "").toLowerCase(), overwrite: false, transformation: { width: 2400, crop: "limit" } });
    return { url: r.secure_url, publicId: r.public_id, width: r.width, height: r.height };
  };
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB });
  const col = mongoose.connection.db.collection("blogposts");
  await Promise.all(posts.map(async (p) => {
    const m = META[p.slug];
    if (!m) return console.log("no details for", p.slug);
    if (await col.findOne({ slug: p.slug })) return console.log("already there:", p.slug);
    const photos = [];
    let body = clean(p.content.rendered, photos);
    // the closing question list becomes the FAQs
    const faqs = [];
    const at = body.search(/<h2>[^<]*(FAQ|Frequently asked)/i);
    if (at > 0) {
      for (const part of body.slice(at).split("<h3>").slice(1)) {
        const [q, a] = part.split("</h3>");
        faqs.push({ q: plain(q), a: [...a.matchAll(/<(p|li)>([\s\S]*?)<\/\1>/g)].map((x) => plain(x[2])).join("\n") });
      }
      body = body.slice(0, at).trim();
    }
    // an opening "Summary:" paragraph becomes the summary
    let excerpt = dec(p.yoast_head_json.description || "");
    body = body.replace(/^<p>\s*<strong>\s*Summary:?\s*<\/strong>:?([\s\S]*?)<\/p>/, (_, s) => { excerpt = plain(s); return ""; }).trim();
    const title = plain(p.title.rendered);
    if (body.startsWith(`<h2>${title}</h2>`)) body = body.slice(title.length + 9).trim();
    if (dry) {
      fs.writeFileSync(`${dir}/old/${p.slug}.html`, body);
      return console.log(p.slug, "| words", plain(body).split(" ").length, "| faqs", faqs.length, faqs.filter((f) => !f.a).length ? "EMPTY ANSWER" : "", "| photos", photos.join(), "| left tags", [...new Set([...body.matchAll(/<([a-z0-9]+)/g)].map((x) => x[1]))].join(), "| £", (plain(body).match(/£[\d,.]+\d/g) || []).join(" "));
    }
    for (const k of new Set(photos)) {
      const im = await upload(`2026/${k === "DSC05629" ? "06" : "05"}/${k}-scaled.jpg`);
      body = body.replaceAll(`@@IMG:${k}@@`, `<img src="${im.url.replace("/upload/", "/upload/f_auto,q_auto,c_fill,w_1400/")}" alt="${PHOTOS[k]}">`);
    }
    const src = typeof m.cover === "number" ? pool[m.cover] : await upload(m.cover);
    const cover = { url: src.url, publicId: src.publicId || "", alt: m.alt, ...(src.width && { width: src.width, height: src.height }) };
    const now = new Date();
    await col.insertOne({
      title, slug: p.slug, oldSlugs: [], status: "published", date: p.date.slice(0, 10), excerpt: excerpt.slice(0, 400), cover, body,
      category: m.cat, tags: m.tags, tours: m.tours, author: { member: "", name: "", role: "", about: "", ...m.author }, faqs,
      seo: { metaTitle: dec(p.yoast_head_json.title || ""), metaDescription: dec(p.yoast_head_json.description || "").slice(0, 320), focusKeyword: m.kw, keywords: m.keys, ogImage: null, canonical: "", noindex: false },
      schemaOptions: { article: "BlogPosting", faq: true, breadcrumb: true, business: true, custom: "" },
      createdAt: new Date(`${p.date_gmt}Z`), updatedAt: now, __v: 0,
    });
    console.log("added", p.slug, faqs.length, "FAQs");
  }));
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
