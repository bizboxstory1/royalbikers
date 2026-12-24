"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Field, inputCls } from "../../tours/editor/fields";
import { removeTranslationKey, saveTranslationKey, type LanguageResult } from "./actions";

export default function KeyForm({ saved }: { saved: string }) {
  const [key, setKey] = useState("");
  const [res, setRes] = useState<LanguageResult | null>(null);
  const [pending, start] = useTransition();
  const run = (job: () => Promise<LanguageResult>) =>
    start(async () => {
      try {
        const r = await job();
        setRes(r);
        if (r.ok) setKey("");
      } catch {
        setRes({ ok: false, message: "Something went wrong. Check your connection and try again." });
      }
    });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveTranslationKey(key));
      }}
      className="mt-5"
    >
      <Field label="API key" hint={saved ? `Saved, ends in ${saved}. Leave empty to keep it.` : "From DeepL or Google Cloud Translation. We can tell which one it is."}>
        {(id) => <input id={id} type="password" autoComplete="new-password" data-1p-ignore data-lpignore="true" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} placeholder={saved ? "••••••••••••" : ""} className={`${inputCls} font-mono`} />}
      </Field>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button disabled={pending || (!key && !saved)} className="flex items-center gap-2 rounded-xl bg-[#1C2226] px-6 py-3 font-bold text-white transition hover:bg-black disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" />} {key || !saved ? "Save key" : "Test saved key"}
        </button>
        {saved && (
          <button type="button" disabled={pending} onClick={() => run(removeTranslationKey)} className="rounded-xl border border-[#1C2226]/20 px-5 py-3 font-semibold text-[#B42318] hover:border-[#B42318]">
            Remove key
          </button>
        )}
      </div>
      <p aria-live="polite" className={`mt-4 font-medium ${res?.ok ? "text-[#1E3B34]" : "text-[#B42318]"}`}>{res?.message}</p>
    </form>
  );
}
