"use client";

import { Fragment, useState, useTransition } from "react";
import { ChevronDown, Loader2, Mail, Phone, Trash2, TriangleAlert } from "lucide-react";
import { WhatsAppIcon } from "@/components/design/Floating";
import { ENQUIRY_STATUS, type EnquiryRecord, type EnquiryStatus } from "@/lib/enquiries/schema";
import { deleteEnquiry, saveNotes, setStatus } from "./actions";

const tone: Record<EnquiryStatus, string> = {
  new: "bg-[#EF7F1A] text-[#1C2226]",
  contacted: "bg-[#F4B223]/30 text-[#1C2226]",
  booked: "bg-[#1E3B34] text-white",
  closed: "bg-[#1C2226]/10 text-[#1C2226]",
  spam: "bg-[#B42318]/10 text-[#B42318]",
};

/** WhatsApp needs the country code, so only numbers typed with one get the button. */
const whatsapp = (phone: string) => {
  const p = phone.trim().replace(/^00/, "+");
  return p.startsWith("+") ? p.replace(/\D/g, "") : null;
};

export default function EnquiryCard({ q, received }: { q: EnquiryRecord; received: string }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(q.notes);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<void>) =>
    start(async () => {
      setError("");
      try {
        await fn();
      } catch {
        setError("That didn't save. Check your connection and try again.");
      }
    });

  const first = q.name.split(/\s+/)[0];
  const subject = encodeURIComponent(`Your enquiry: ${q.tourName}`);
  const hello = encodeURIComponent(`Hi ${first}, this is Royal Bikers. Thanks for your enquiry.`);
  const wa = whatsapp(q.phone);
  const button = "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition";

  return (
    <li className={`rounded-2xl border bg-white ${q.status === "new" ? "border-[#EF7F1A]/50" : "border-[#1C2226]/10"}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 p-4 text-left sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto_auto] sm:px-5">
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold">{q.name}</span>
          <span className="block text-sm text-[#1C2226]/60">{received}</span>
        </span>
        <span className="order-3 col-span-2 min-w-0 text-sm sm:order-none sm:col-span-1">
          <span className="block truncate font-semibold">{q.tourName}</span>
          <span className="block text-[#1C2226]/60">
            {q.dates}, {q.riders} rider{q.riders === 1 ? "" : "s"}
          </span>
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tone[q.status]}`}>{ENQUIRY_STATUS.find((s) => s.key === q.status)?.label}</span>
        <ChevronDown className={`hidden size-5 text-[#1C2226]/40 transition sm:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="grid gap-6 border-t border-[#1C2226]/10 p-4 sm:p-5 lg:grid-cols-2">
          <div>
            <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5 text-[15px]">
              <dt className="text-[#1C2226]/60">Email</dt>
              <dd className="break-words font-semibold">{q.email}</dd>
              <dt className="text-[#1C2226]/60">Phone</dt>
              <dd className="font-semibold">{q.phone || "Not given"}</dd>
              {q.details.map((d) => (
                <Fragment key={d.label}>
                  <dt className="text-[#1C2226]/60">{d.label}</dt>
                  <dd className="break-words font-semibold">{d.value}</dd>
                </Fragment>
              ))}
              <dt className="text-[#1C2226]/60">Sent from</dt>
              <dd className="break-words">{q.page || "Website"}</dd>
            </dl>
            <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-[#F3F3F1] p-4 text-[15px]">{q.message || "No message."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${encodeURIComponent(q.email)}?subject=${subject}`} className={`${button} bg-[#1C2226] text-white hover:bg-black`}>
                <Mail className="size-4" /> Email
              </a>
              {wa && (
                <a href={`https://wa.me/${wa}?text=${hello}`} target="_blank" rel="noreferrer" className={`${button} bg-[#25D366] text-[#1C2226] hover:brightness-95`}>
                  <WhatsAppIcon className="size-4" /> WhatsApp
                </a>
              )}
              {q.phone && (
                <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className={`${button} border border-[#1C2226]/15 hover:border-[#1C2226]/40`}>
                  <Phone className="size-4" /> Call
                </a>
              )}
            </div>
            {q.alert === "failed" && (
              <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#B42318]">
                <TriangleAlert className="size-4 shrink-0" /> The email alert for this enquiry could not be sent.
              </p>
            )}
          </div>

          <div>
            <p className="text-sm font-bold">Status</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ENQUIRY_STATUS.map((s) => (
                <button key={s.key} type="button" disabled={pending} aria-pressed={q.status === s.key} onClick={() => run(() => setStatus(q.id, s.key))} className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${q.status === s.key ? tone[s.key] : "bg-[#1C2226]/5 text-[#1C2226]/70 hover:bg-[#1C2226]/10"}`}>
                  {s.label}
                </button>
              ))}
            </div>
            <label className="mt-5 block">
              <span className="text-sm font-bold">Private notes</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={5000} placeholder="Only your team sees this" className="mt-2 w-full rounded-xl border border-[#1C2226]/15 px-3.5 py-2.5 text-[15px] outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A]" />
            </label>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <button type="button" disabled={pending || notes.trim() === q.notes} onClick={() => run(() => saveNotes(q.id, notes))} className={`${button} bg-[#EF7F1A] text-[#1C2226] disabled:bg-[#1C2226]/10 disabled:text-[#1C2226]/50`}>
                {pending && <Loader2 className="size-4 animate-spin" />} Save notes
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (window.confirm(`Delete the enquiry from ${q.name}? This can't be undone.`)) run(() => deleteEnquiry(q.id));
                }}
                className={`${button} text-[#B42318] hover:bg-[#B42318]/10`}
              >
                <Trash2 className="size-4" /> Delete
              </button>
            </div>
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#B42318]">{error}</p>}
          </div>
        </div>
      )}
    </li>
  );
}
