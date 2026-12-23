"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";

export const inputCls =
  "w-full rounded-xl border border-[#1C2226]/15 bg-white px-3.5 py-2.5 text-[15px] outline-none transition placeholder:text-[#1C2226]/35 focus:border-[#EF7F1A] focus:ring-4 focus:ring-[#EF7F1A]/15";

export function Card({ title, hint, children, action }: { title?: string; hint?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#1C2226]/10 bg-white p-4 sm:p-6">
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-lg font-bold">{title}</h2>}
            {hint && <p className="mt-0.5 text-sm text-[#1C2226]/60">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  error,
  count,
  max,
  children,
  className = "",
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  count?: number;
  max?: number;
  children: (id: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const over = max != null && count != null && count > max;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {max != null && count != null && (
          <span className={`text-xs tabular-nums ${over ? "font-bold text-[#B42318]" : "text-[#1C2226]/50"}`}>
            {count} / {max}
          </span>
        )}
      </div>
      {children(id)}
      {error ? <p className="mt-1.5 text-sm font-medium text-[#B42318]">{error}</p> : hint ? <p className="mt-1.5 text-sm text-[#1C2226]/55">{hint}</p> : null}
    </div>
  );
}

export function Text({
  label,
  value,
  onChange,
  hint,
  error,
  max,
  placeholder,
  className,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: React.ReactNode;
  error?: string;
  max?: number;
  placeholder?: string;
  className?: string;
  prefix?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} count={max ? value.length : undefined} max={max} className={className}>
      {(id) =>
        prefix ? (
          <div className={`${inputCls} flex items-center gap-0 !p-0`}>
            <span className="shrink-0 select-none py-2.5 pl-3.5 text-[#1C2226]/45">{prefix}</span>
            <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent py-2.5 pr-3.5 outline-none" />
          </div>
        ) : (
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} aria-invalid={!!error} />
        )
      }
    </Field>
  );
}

export function Area({
  label,
  value,
  onChange,
  hint,
  error,
  max,
  rows = 3,
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: React.ReactNode;
  error?: string;
  max?: number;
  rows?: number;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} count={max ? value.length : undefined} max={max} className={className}>
      {(id) => <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputCls} resize-y`} />}
    </Field>
  );
}

export function Num({
  label,
  value,
  onChange,
  hint,
  suffix,
  className,
  step,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  hint?: React.ReactNode;
  suffix?: string;
  className?: string;
  step?: number;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => (
        <div className={`${inputCls} flex items-center gap-2 !p-0`}>
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={0}
            step={step ?? 1}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
            className="min-w-0 flex-1 bg-transparent py-2.5 pl-3.5 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && <span className="shrink-0 pr-3.5 text-sm text-[#1C2226]/50">{suffix}</span>}
        </div>
      )}
    </Field>
  );
}

export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string }[];
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-[#EF7F1A]" : "bg-[#1C2226]/20"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-[#1C2226]/55">{hint}</span>}
      </span>
    </label>
  );
}

export function Chips<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T[];
  onChange: (v: T[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
              on ? "border-[#1C2226] bg-[#1C2226] text-white" : "border-[#1C2226]/20 bg-white hover:border-[#1C2226]/50"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Editable list of short lines, e.g. highlights or inclusions. Paste many lines at once to add them all. */
export function ListEditor({ items, onChange, placeholder, addLabel = "Add line" }: { items: string[]; onChange: (v: string[]) => void; placeholder?: string; addLabel?: string }) {
  const [draft, setDraft] = useState("");
  const add = (text: string) => {
    const lines = text
      .split(/\n+/)
      .map((l) => l.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim())
      .filter(Boolean);
    if (lines.length) onChange([...items, ...lines]);
    setDraft("");
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <ol className="grid gap-2">
        {items.map((it, i) => (
          <li key={i} className="group flex items-center gap-2">
            <span className="w-6 shrink-0 text-right text-sm max-sm:hidden tabular-nums text-[#1C2226]/40">{i + 1}</span>
            <textarea rows={1} value={it} onChange={(e) => onChange(items.map((x, k) => (k === i ? e.target.value.replace(/\s*\n\s*/g, " ") : x)))} className={`${inputCls} field-sizing-content resize-none py-2`} aria-label={`Line ${i + 1}`} />
            <div className="flex shrink-0 opacity-60 transition group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} className="rounded-lg p-1.5 hover:bg-[#1C2226]/5" aria-label="Move up">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="rounded-lg p-1.5 hover:bg-[#1C2226]/5" aria-label="Move down">
                <ArrowDown className="size-4" />
              </button>
              <button type="button" onClick={() => onChange(items.filter((_, k) => k !== i))} className="rounded-lg p-1.5 text-[#B42318] hover:bg-[#B42318]/10" aria-label="Remove">
                <X className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex gap-2">
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              add(draft);
            }
          }}
          onPaste={(e) => {
            const t = e.clipboardData.getData("text");
            if (t.includes("\n")) {
              e.preventDefault();
              add(t);
            }
          }}
          placeholder={placeholder ?? "Type and press Enter. Paste a list to add every line."}
          className={`${inputCls} resize-none py-2`}
        />
        <button type="button" onClick={() => add(draft)} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#1C2226]/15 bg-white px-3.5 text-sm font-semibold hover:border-[#1C2226]/40">
          <Plus className="size-4" /> {addLabel}
        </button>
      </div>
    </div>
  );
}
