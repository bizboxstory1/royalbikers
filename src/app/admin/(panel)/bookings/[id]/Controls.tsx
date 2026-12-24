"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inputCls } from "../../tours/editor/fields";
import { cancelBooking, deleteBooking, recheckBooking, saveBookingNotes } from "../actions";

export default function Controls({ id, token, notes, status, opened, canDelete }: { id: string; token: string; notes: string; status: string; opened: boolean; canDelete: boolean }) {
  const router = useRouter();
  const [text, setText] = useState(notes);
  const [ask, setAsk] = useState<"" | "cancel" | "delete">("");
  const [said, setSaid] = useState("");
  const [pending, start] = useTransition();
  const quiet = "rounded-xl border border-[#1C2226]/20 bg-white px-4 py-2.5 text-sm font-semibold hover:border-[#1C2226] disabled:opacity-40";
  return (
    <div className="mt-5 grid grid-cols-1 gap-5">
      <div className="rounded-2xl border border-[#1C2226]/10 bg-white p-4 sm:p-6">
        <label className="block">
          <span className="text-lg font-bold">Private notes</span>
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className={`${inputCls} mt-3`} placeholder="Only the team sees these" />
        </label>
        <button type="button" disabled={pending || text === notes} onClick={() => start(() => saveBookingNotes(id, text))} className="mt-3 rounded-xl bg-[#1C2226] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40">
          Save notes
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={`/booking/${token}`} target="_blank" className={quiet}>Open the customer&apos;s page</a>
        {opened && (
          <button type="button" disabled={pending} onClick={() => start(async () => setSaid(await recheckBooking(id)))} className={quiet}>
            Check for payment
          </button>
        )}
        {status !== "cancelled" && !ask && <button type="button" onClick={() => setAsk("cancel")} className={`${quiet} text-[#B42318]`}>Cancel booking</button>}
        {canDelete && !ask && <button type="button" onClick={() => setAsk("delete")} className={`${quiet} text-[#B42318]`}>Delete</button>}
        {said && <p role="status" className="text-[15px] font-medium">{said}</p>}
      </div>
      {ask && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B42318]/25 bg-white p-4">
          <p className="max-w-xl">{ask === "cancel" ? "Cancel this booking? Its seats go back on sale. Money is not refunded from here: do that in Razorpay or Stripe." : "Delete this booking for good? Its seats go back on sale."}</p>
          <span className="flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  if (ask === "cancel") await cancelBooking(id);
                  else {
                    await deleteBooking(id);
                    router.replace("/admin/bookings");
                  }
                  setAsk("");
                })
              }
              className="rounded-xl bg-[#B42318] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {ask === "cancel" ? "Cancel booking" : "Delete"}
            </button>
            <button type="button" onClick={() => setAsk("")} className={quiet}>Keep it</button>
          </span>
        </div>
      )}
    </div>
  );
}
