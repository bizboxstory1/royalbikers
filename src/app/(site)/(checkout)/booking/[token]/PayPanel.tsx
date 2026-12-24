"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import HowToPay, { type Part } from "@/components/booking/HowToPay";
import { goPay } from "@/components/booking/pay";
import { checkPayment, payBooking } from "@/lib/bookings/actions";
import { cash } from "@/lib/bookings/schema";
import type { PublicGateway } from "@/lib/payments/types";
import type { Currency } from "@/lib/tours/schema";

export default function PayPanel({ token, gateways, paid, deposit, total, currency, returned, notice }: { token: string; gateways: PublicGateway[]; paid: number; deposit: number; total: number; currency: Currency; returned: boolean; notice: string }) {
  const router = useRouter();
  const [part, setPart] = useState<Part>(paid ? "full" : "deposit");
  const [gateway, setGateway] = useState(gateways[0]?.key ?? "stripe");
  const [error, setError] = useState(notice);
  const [checking, setChecking] = useState(returned);
  const [pending, start] = useTransition();
  const [opening, setOpening] = useState(false);
  const asked = useRef(false);

  // back from paying: ask the gateway, which can need a few seconds
  useEffect(() => {
    if (!returned || asked.current) return;
    asked.current = true;
    (async () => {
      for (let i = 0; i < 5; i++) {
        if (await checkPayment(token).catch(() => false)) break;
        await new Promise((r) => setTimeout(r, 2500));
      }
      setChecking(false);
      setError("We haven't seen the payment yet. If you did pay, wait a minute and refresh this page. Please don't pay twice.");
      router.replace(`/booking/${token}`);
    })();
  }, [returned, token, router]);

  if (checking)
    return (
      <p role="status" className="mt-6 flex items-center gap-3 rounded-2xl bg-[#E4E7E5] p-4 font-bold">
        <Loader2 className="size-5 animate-spin" /> Confirming your payment
      </p>
    );
  if (!gateways.length) return <p className="mt-6 rounded-2xl bg-[#E4E7E5] p-4">Online payment isn&apos;t available for this booking right now. Please message us to pay.</p>;

  const all = total - paid;
  const dep = paid ? 0 : deposit;
  const busy = pending || opening;
  return (
    <div className="mt-6">
      <HowToPay gateways={gateways} gateway={gateway} setGateway={setGateway} part={part} setPart={setPart} deposit={dep} all={all} currency={currency} />
      {error && <p role="alert" className="mt-4 font-medium text-[#B42318]">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          start(async () => {
            setError("");
            try {
              const r = await payBooking(token, gateway, part);
              if (!r.ok) return setError(r.error);
              setOpening(true);
              await goPay(r.pay, (href) => {
                setOpening(false);
                router.replace(href);
              });
            } catch {
              setError("We couldn't reach the server, and nothing was charged. Check your connection and try again.");
            }
          })
        }
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#EF7F1A] px-6 py-4 text-lg font-bold transition hover:bg-[#F4B223] disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-5" />} {busy ? "Opening payment" : `Pay ${cash(part === "deposit" && dep ? dep : all, currency)}`}
      </button>
    </div>
  );
}
