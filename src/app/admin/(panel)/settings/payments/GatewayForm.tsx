"use client";

import { useState, useTransition } from "react";
import { Check, CircleCheck, Copy, Loader2, TriangleAlert } from "lucide-react";
import { gatewayName, type AdminGateway, type GatewayInput, type KeysInput, type Mode } from "@/lib/payments/types";
import { CURRENCIES } from "@/lib/tours/schema";
import { Chips, Field, Toggle, inputCls } from "../../tours/editor/fields";
import { saveGateway, type SaveGatewayResult } from "./actions";

const HELP = {
  razorpay: { where: "Razorpay Dashboard, Account & Settings, API Keys", hook: "Razorpay Dashboard, Account & Settings, Webhooks. Tick the event payment.captured and make up a secret of your own.", secret: "Key Secret" },
  stripe: { where: "Stripe Dashboard, Developers, API keys", hook: "Stripe Dashboard, Developers, Webhooks. Choose the event checkout.session.completed, then copy its signing secret.", secret: "Secret key" },
};

export default function GatewayForm({ g, webhookUrl }: { g: AdminGateway; webhookUrl: string }) {
  const blank = (m: Mode): KeysInput => ({ keyId: g[m].keyId, secret: "", webhook: "" });
  const [form, setForm] = useState<GatewayInput>({ enabled: g.enabled, mode: g.mode, currencies: g.currencies, test: blank("test"), live: blank("live") });
  const [res, setRes] = useState<SaveGatewayResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const help = HELP[g.key];
  const m = form.mode;
  const set = (p: Partial<GatewayInput>) => {
    setForm((f) => ({ ...f, ...p }));
    setRes(null);
  };
  const setKey = (p: Partial<KeysInput>) => set({ [m]: { ...form[m], ...p } });
  const err = (k: string) => (res && !res.ok ? res.fields[k] : undefined);

  const secretBox = (name: "secret" | "webhook", label: string, hint: string) => (
    <Field label={label} hint={g[m][name] ? `Saved, ends in ${g[m][name]}. Leave empty to keep it.` : hint} error={err(`${m}.${name}`)}>
      {(id) => <input id={id} type="password" autoComplete="new-password" spellCheck={false} data-1p-ignore data-lpignore="true" value={form[m][name]} onChange={(e) => setKey({ [name]: e.target.value })} placeholder={g[m][name] ? "••••••••••••" : ""} className={`${inputCls} font-mono`} />}
    </Field>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          try {
            const r = await saveGateway(g.key, form);
            setRes(r);
            if (r.ok) setForm((f) => ({ ...f, test: { ...f.test, secret: "", webhook: "" }, live: { ...f.live, secret: "", webhook: "" } }));
          } catch {
            setRes({ ok: false, error: "Not saved. Check your connection and try again.", fields: {} });
          }
        });
      }}
      className="rounded-2xl border border-[#1C2226]/10 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{gatewayName(g.key)}</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${!g.enabled ? "bg-[#1C2226]/10" : g.mode === "test" ? "bg-[#F4B223]" : "bg-[#1E3B34] text-white"}`}>{!g.enabled ? "Off" : g.mode === "test" ? "On, test mode" : "On, taking real money"}</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6">
        <Toggle label="Let customers pay with this" checked={form.enabled} onChange={(enabled) => set({ enabled })} />
        <div>
          <div role="radiogroup" aria-label="Mode" className="grid max-w-sm grid-cols-2 rounded-xl bg-[#1C2226]/[0.07] p-1">
            {(["test", "live"] as const).map((x) => (
              <button key={x} type="button" role="radio" aria-checked={m === x} onClick={() => set({ mode: x })} className={`rounded-lg py-2.5 font-bold transition ${m === x ? "bg-white shadow-sm" : "text-[#1C2226]/65 hover:text-[#1C2226]"}`}>
                {x === "test" ? "Test" : "Live"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-[#1C2226]/65">{m === "test" ? "Only test cards work, and no money moves." : "Real cards are charged. Test one small booking first."}</p>
        </div>
        {g[m].broken && <p className="rounded-xl bg-[#FBE6B4] p-3 text-[15px] font-medium">The saved {m} keys can&apos;t be read on this site, because AUTH_SECRET is different here. Paste them again, or use the same AUTH_SECRET everywhere.</p>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {g.key === "razorpay" && (
            <Field label="Key ID" error={err(`${m}.keyId`)}>
              {(id) => <input id={id} autoComplete="off" spellCheck={false} value={form[m].keyId} onChange={(e) => setKey({ keyId: e.target.value })} placeholder={`rzp_${m}_`} className={`${inputCls} font-mono`} />}
            </Field>
          )}
          {secretBox("secret", help.secret, g.key === "stripe" ? `Starts with sk_${m}_` : "Shown once, when you create the key.")}
        </div>
        <p className="-mt-3 text-sm text-[#1C2226]/65">Find them in {help.where}. Switch the dashboard to {m} mode first.</p>

        <div className="rounded-xl bg-[#F3F4F2] p-4">
          <p className="font-bold">Webhook</p>
          <p className="mt-1 text-sm text-[#1C2226]/70">Confirms a booking even when the customer closes the page right after paying. Add this address in {help.hook}</p>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#1C2226]/15 bg-white py-1 pl-3 pr-1">
            <code className="min-w-0 flex-1 break-all py-1 text-sm">{webhookUrl}</code>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(webhookUrl).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold hover:bg-[#1C2226]/5"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div className="mt-4">{secretBox("webhook", "Webhook secret", "Optional for testing, needed before you go live.")}</div>
        </div>

        <div>
          <p className="mb-2 font-semibold">Currencies</p>
          <Chips options={CURRENCIES.map((c) => ({ value: c, label: c }))} value={form.currencies} onChange={(currencies) => set({ currencies })} />
          <p className="mt-2 text-sm text-[#1C2226]/65">Customers see this option only for these currencies.{g.key === "razorpay" && " Anything other than INR needs international payments switched on in your Razorpay account."}</p>
          {err("currencies") && <p className="mt-1.5 text-sm font-medium text-[#B42318]">{err("currencies")}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#1C2226]/10 pt-5">
        <button disabled={pending} className="flex items-center gap-2 rounded-xl bg-[#1C2226] px-6 py-3 font-bold text-white transition hover:bg-black disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" />} {pending ? "Saving and checking" : `Save ${gatewayName(g.key)}`}
        </button>
        <div aria-live="polite" className="min-w-0 flex-1 basis-60 text-[15px] font-medium">
          {res?.ok && !res.warning && (
            <p className="flex items-start gap-2 text-[#1E3B34]">
              <CircleCheck className="mt-0.5 size-5 shrink-0" /> {res.message}
            </p>
          )}
          {res && (!res.ok || res.warning) && (
            <p className="flex items-start gap-2 text-[#B42318]">
              <TriangleAlert className="mt-0.5 size-5 shrink-0" /> {res.ok ? `${res.message} ${res.warning}` : res.error}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
