"use client";

import { useState, useTransition } from "react";
import type { Contact, ContactField } from "@/lib/contact/schema";
import { Card, Text } from "../../tours/editor/fields";
import { saveContact, type ContactResult } from "./actions";

export default function ContactForm({ initial }: { initial: Contact }) {
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [said, setSaid] = useState<ContactResult | null>(null);
  const [busy, start] = useTransition();
  const changed = JSON.stringify(c) !== JSON.stringify(saved);
  const box = (key: ContactField, label: string, more: { hint?: string; placeholder?: string; className?: string } = {}) => (
    <Text
      label={label}
      value={c[key]}
      onChange={(v) => {
        setC({ ...c, [key]: v });
        setSaid(null);
      }}
      error={said?.fields?.[key]}
      {...more}
    />
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveContact(c).catch(() => ({ ok: false, message: "That didn't work. Please try again." }));
          if (r.ok) setSaved(c);
          setSaid(r);
        });
      }}
      className="grid grid-cols-1 gap-5"
    >
      <Card title="Messages">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {box("whatsapp", "WhatsApp number", { hint: "Every WhatsApp button on the website opens this number.", placeholder: "+91 98765 43210" })}
          {box("email", "Email", { hint: "Shown in the footer. Enquiry alerts go to a separate address." })}
        </div>
      </Card>
      <Card title="United Kingdom">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {box("ukStreet", "Street")}
          {box("ukCity", "Town or city")}
          {box("ukPostcode", "Postcode")}
          {box("ukPhone", "Phone", { placeholder: "+44 7000 000000" })}
        </div>
      </Card>
      <Card title="India">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {box("indiaAddress", "Address")}
          {box("indiaPhone", "Phone", { placeholder: "+91 98765 43210" })}
        </div>
      </Card>
      <Card title="Social pages" hint="Leave a box empty to hide that icon.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {box("instagram", "Instagram", { placeholder: "https://www.instagram.com/" })}
          {box("facebook", "Facebook", { placeholder: "https://www.facebook.com/" })}
          {box("youtube", "YouTube", { placeholder: "https://www.youtube.com/" })}
          {box("tripadvisor", "Tripadvisor", { placeholder: "https://www.tripadvisor.co.uk/", hint: "Opens from the Tripadvisor badge in the footer." })}
        </div>
      </Card>
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-[#1C2226]/10 bg-[#F3F4F2] px-4 py-3 sm:mx-0 sm:px-0">
        <button type="submit" disabled={busy || !changed} className="rounded-xl bg-[#EF7F1A] px-6 py-3 font-bold disabled:opacity-45">
          {busy ? "Saving" : "Save"}
        </button>
        {said && <p role={said.ok ? "status" : "alert"} className={`font-semibold ${said.ok ? "text-[#1E3B34]" : "text-[#B42318]"}`}>{said.message}</p>}
      </div>
    </form>
  );
}
