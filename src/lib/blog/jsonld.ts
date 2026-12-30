import { business } from "@/lib/business";
import type { Contact } from "@/lib/contact/schema";
import { metaDescription, parseCustomSchema, wordCount, type Author, type PostInput } from "./schema";

/** The company as Google should see it. */
export function businessLd(site: string, contact: Contact) {
  return {
    "@type": "TravelAgency",
    "@id": `${site}/#business`,
    name: business.name,
    legalName: business.legalName,
    description: business.description,
    url: site,
    logo: `${site}/brand/logo.png`,
    image: `${site}/brand/logo.png`,
    foundingDate: business.founded,
    founder: business.founders.map((name) => ({ "@type": "Person", name })),
    areaServed: ["India", "Nepal", "Bhutan"].map((name) => ({ "@type": "Country", name })),
    email: contact.email,
    telephone: contact.ukPhone || contact.indiaPhone || contact.whatsapp,
    address: [
      { "@type": "PostalAddress", streetAddress: contact.ukStreet, addressLocality: contact.ukCity, postalCode: contact.ukPostcode, addressCountry: "GB" },
      ...(contact.indiaAddress ? [{ "@type": "PostalAddress", streetAddress: contact.indiaAddress, addressCountry: "IN" }] : []),
    ],
    contactPoint: [[contact.ukPhone, "GB"], [contact.indiaPhone, "IN"]].filter(([n]) => n).map(([telephone, areaServed]) => ({ "@type": "ContactPoint", telephone, contactType: "customer service", areaServed })),
    sameAs: [contact.instagram, contact.facebook, contact.youtube, contact.tripadvisor].filter(Boolean),
  };
}

/** Everything Google reads about a post. Used on the page and for the preview in the editor. */
export function postJsonLd(p: PostInput, by: Author, site: string, contact: Contact, updatedAt?: string): object[] {
  const url = p.seo.canonical || `${site}/blog/${p.slug}`;
  const org = { "@id": `${site}/#business` };
  const out: object[] = [];

  if (p.schema.article !== "none") {
    const image = p.seo.ogImage?.url ?? p.cover?.url;
    const keywords = [...new Set([p.seo.focusKeyword, ...p.seo.keywords, ...p.tags].filter(Boolean))];
    out.push({
      "@type": p.schema.article,
      "@id": `${url}#article`,
      headline: p.title,
      description: metaDescription(p),
      ...(image && { image: [image] }),
      datePublished: p.date,
      ...(updatedAt && { dateModified: updatedAt }),
      author: by.person ? { "@type": "Person", name: by.name, ...(by.role && { jobTitle: by.role }), ...(by.about && { description: by.about }) } : { "@type": "Organization", name: by.name, url: site },
      publisher: { "@type": "Organization", ...org, name: business.name, logo: { "@type": "ImageObject", url: `${site}/brand/logo.png` } },
      mainEntityOfPage: url,
      ...(p.category && { articleSection: p.category }),
      ...(keywords.length && { keywords: keywords.join(", ") }),
      wordCount: wordCount(p.body),
      inLanguage: "en-GB",
    });
  }
  if (p.schema.breadcrumb)
    out.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${site}/blog` },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    });
  const faqs = p.faqs.filter((f) => f.q && f.a);
  if (p.schema.faq && faqs.length)
    out.push({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  if (p.schema.business)
    out.push(businessLd(site, contact));

  const blocks: object[] = out.length ? [{ "@context": "https://schema.org", "@graph": out }] : [];
  for (const c of parseCustomSchema(p.schema.custom) ?? []) blocks.push({ "@context": "https://schema.org", ...c });
  return blocks;
}
