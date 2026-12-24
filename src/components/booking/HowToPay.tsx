"use client";

import { cash } from "@/lib/bookings/schema";
import { GATEWAYS, type GatewayKey, type PublicGateway } from "@/lib/payments/types";
import type { Currency } from "@/lib/tours/schema";

export type Part = "deposit" | "full";

function Option({ on, onPick, title, sub, right, name }: { on: boolean; onPick: () => void; title: string; sub: string; right?: string; name: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition ${on ? "border-[#EF7F1A] bg-[#EF7F1A]/[0.06]" : "border-[#1C2226]/15 hover:border-[#1C2226]/40"}`}>
      <input type="radio" name={name} checked={on} onChange={onPick} className="size-5 shrink-0 accent-[#EF7F1A]" />
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-bold">{title}</span>
        <span className="block text-[15px] text-[#1C2226]/70">{sub}</span>
      </span>
      {right && <span className="shrink-0 text-lg font-bold tabular-nums">{right}</span>}
    </label>
  );
}

/** Deposit or everything, and which gateway. `deposit` is 0 when it is already paid or not offered. */
export default function HowToPay({ gateways, gateway, setGateway, part, setPart, deposit, all, currency }: { gateways: PublicGateway[]; gateway: GatewayKey; setGateway: (g: GatewayKey) => void; part: Part; setPart: (p: Part) => void; deposit: number; all: number; currency: Currency }) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {deposit > 0 && deposit < all && (
        <div role="radiogroup" aria-label="How much to pay now" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
          <Option name="part" on={part === "deposit"} onPick={() => setPart("deposit")} title="Pay the deposit" sub={`Then ${cash(all - deposit, currency)} before the ride`} right={cash(deposit, currency)} />
          <Option name="part" on={part === "full"} onPick={() => setPart("full")} title="Pay in full" sub="Nothing left to pay later" right={cash(all, currency)} />
        </div>
      )}
      {gateways.length > 1 && (
        <div role="radiogroup" aria-label="Pay with" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
          {gateways.map((g) => {
            const info = GATEWAYS.find((x) => x.key === g.key)!;
            return <Option key={g.key} name="gateway" on={gateway === g.key} onPick={() => setGateway(g.key)} title={info.name} sub={info.pays} />;
          })}
        </div>
      )}
      {gateways.some((g) => g.key === gateway && g.test) && <p className="rounded-xl bg-[#FBE6B4] px-4 py-3 text-[15px] font-medium">Test mode: no money is taken. Use a test card, not a real one.</p>}
    </div>
  );
}
