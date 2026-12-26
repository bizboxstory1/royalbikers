"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCustomer } from "../actions";

export default function Remove({ id }: { id: string }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const btn = "rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60";
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className={`${btn} mt-6 border border-[#1C2226]/20 text-[#B42318]`}>Delete customer</button>;
  return (
    <div className="mt-6 rounded-2xl border border-[#B42318]/30 bg-white p-4">
      <p>Delete this customer? Their name, email and phone are removed for good.</p>
      {error && <p role="alert" className="mt-2 font-semibold text-[#B42318]">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            start(async () => {
              const r = await deleteCustomer(id).catch(() => ({ ok: false, error: "That didn't work. Please try again." }));
              if (!r.ok) return setError(r.error ?? "");
              router.push("/admin/customers");
              router.refresh();
            })
          }
          className={`${btn} bg-[#B42318] text-white`}
        >
          {busy ? "Deleting" : "Delete"}
        </button>
        <button type="button" disabled={busy} onClick={() => setAsk(false)} className={`${btn} border border-[#1C2226]/20`}>Keep</button>
      </div>
    </div>
  );
}
