"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Field, inputCls } from "../tours/editor/fields";

/** Short words or phrases as chips. Enter or a comma adds one; a pasted comma list adds them all. */
export default function TagInput({ label, value, onChange, hint, placeholder, max = 20, error }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string; placeholder?: string; max?: number; error?: string }) {
  const [draft, setDraft] = useState("");
  const add = (text: string) => {
    const next = [...value];
    for (const t of text.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean)) if (!next.some((x) => x.toLowerCase() === t.toLowerCase())) next.push(t);
    onChange(next.slice(0, max));
    setDraft("");
  };
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => (
        <div className={`${inputCls} flex flex-wrap items-center gap-1.5 !p-2`}>
          {value.map((t) => (
            <span key={t} className="flex max-w-full items-center gap-1 rounded-lg bg-[#1C2226]/8 py-1 pl-2.5 pr-1 text-sm font-semibold">
              <span className="truncate">{t}</span>
              <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="rounded p-0.5 hover:bg-[#1C2226]/10">
                <X className="size-3.5" />
              </button>
            </span>
          ))}
          <input
            id={id}
            value={draft}
            onChange={(e) => (/[,\n]/.test(e.target.value) ? add(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (draft.trim()) add(draft);
              }
              if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            onBlur={() => draft.trim() && add(draft)}
            placeholder={value.length ? "" : placeholder}
            className="min-w-28 flex-1 bg-transparent px-1.5 py-1 outline-none"
          />
        </div>
      )}
    </Field>
  );
}
