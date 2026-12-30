import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { bookingByToken, publicBooking } from "@/lib/bookings/data";
import { cash } from "@/lib/bookings/schema";
import { activeGateways } from "@/lib/payments/settings";
import { emailReady } from "@/lib/email";
import { CheckCircle2 } from "lucide-react";
import { familyCode } from "@/lib/tracking/data";
import NextSteps from "./NextSteps";
import PayPanel from "./PayPanel";

// the address holds a private code, so it must not leak to other sites or to Google
export const metadata: Metadata = { title: { absolute: "Your booking | Royal Bikers" }, robots: { index: false }, referrer: "no-referrer" };

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
type Props = { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const day = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const over = (end: string) => Date.parse(end) < Date.now() - 2 * 24 * 60 * 60 * 1000;
const withinAnHour = (at: string) => Date.now() - Date.parse(at) < 60 * 60 * 1000;

/** An all-day calendar entry, as a file the phone or computer can open. */
function calendarFile(b: { ref: string; tourName: string; start: string; end: string }) {
  const plain = (iso: string) => iso.replaceAll("-", "");
  const after = new Date(Date.parse(b.end) + 24 * 60 * 60 * 1000).toISOString().slice(0, 10); // the end day itself doesn't count
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const text = `Royal Bikers: ${b.tourName}`.replace(/[\\;,]/g, "\\$&");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Royal Bikers//Booking//EN", "BEGIN:VEVENT", `UID:${b.ref}@royalbikers.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${plain(b.start)}`, `DTEND;VALUE=DATE:${plain(after)}`, `SUMMARY:${text}`, `DESCRIPTION:Booking ${b.ref}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

async function Content({ params, searchParams }: Props) {
  await io();
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const doc = await bookingByToken(token);
  if (!doc) notFound();
  const b = publicBooking(doc);
  const gateways = (await activeGateways()).filter((g) => g.currencies.includes(b.currency) && (!b.paid || g.test === b.test));
  const left = Math.max(0, b.total - b.paid);
  const ok = b.status === "confirmed";
  const track = ok && !over(b.end) ? await familyCode(String(doc.departure)) : null;
  const first = b.name.split(/\s+/)[0];
  const latest = b.payments.at(-1);
  const justPaid = ok && latest && withinAnHour(latest.at) ? latest : null;
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-10">
      <div>
        {justPaid && (
          <p role="status" className="mb-5 flex w-fit items-center gap-2 rounded-full bg-[#1E3B34] py-2 pl-3 pr-5 font-bold text-white">
            <CheckCircle2 className="size-6 text-[#F4B223]" /> <span>{`Thank you, we have your payment of ${cash(justPaid.amount, b.currency)}`}</span>
          </p>
        )}
        <h1 className={`${display} text-5xl leading-[0.92] sm:text-7xl`}>{b.status === "cancelled" ? "This booking is cancelled" : ok ? `You're riding with us, ${first}` : "One step left: payment"}</h1>
        <p className="mt-4 max-w-xl text-lg">
          {b.status === "cancelled" ? "If that's a surprise, message us and we will look into it." : ok ? "Your place is booked. Save this page's address: it is your own booking page, and you can come back to it any time." : "Your details are saved, but your seat is only yours once the payment goes through."}
        </p>
        {ok && emailReady() && <p className="mt-2 max-w-xl text-lg">We have also emailed you the details.</p>}
        {ok && <NextSteps calendar={calendarFile(b)} file={`royal-bikers-${b.ref}.ics`} track={track} />}
        {b.test && ok && <p className="mt-4 w-fit rounded-xl bg-[#FBE6B4] px-4 py-3 font-medium">This is a test booking. No money was taken.</p>}
        <dl className="mt-8 divide-y divide-[#1C2226]/15 border-y border-[#1C2226]/15 [&>div]:grid [&>div]:grid-cols-[6.5rem_minmax(0,1fr)] [&>div]:gap-4 [&>div]:py-4 [&_dd]:font-bold [&_dt]:text-[#1C2226]/75">
          <div><dt>Booking</dt><dd className="tabular-nums">{b.ref}</dd></div>
          <div><dt>Tour</dt><dd><Link href={`/tours/${b.tourSlug}`} className="underline decoration-[#EF7F1A] decoration-2 underline-offset-4">{b.tourName}</Link></dd></div>
          <div><dt>Starts</dt><dd>{day(b.start)}</dd></div>
          <div><dt>Ends</dt><dd>{day(b.end)}</dd></div>
          <div><dt>Places</dt><dd>{b.items.map((i) => `${i.qty} x ${i.label}`).join(", ")}</dd></div>
          <div><dt>Contact</dt><dd className="break-words">{b.email}<br />{b.phone}</dd></div>
        </dl>
      </div>
      <aside className="rounded-[1.75rem] bg-white p-5 sm:p-7">
        <dl className="grid gap-2 text-lg">
          <div className="flex justify-between gap-4"><dt>Total</dt><dd className="font-bold tabular-nums">{cash(b.total, b.currency)}</dd></div>
          {b.payments.map((p) => (
            <div key={p.id} className="flex justify-between gap-4"><dt>{`Paid ${new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}`}</dt><dd className="font-bold tabular-nums">{cash(p.amount, b.currency)}</dd></div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-[#1C2226]/15 pt-3 font-bold"><dt>Left to pay</dt><dd className="text-3xl tabular-nums">{cash(left, b.currency)}</dd></div>
        </dl>
        {b.status !== "cancelled" && left > 0 && <PayPanel key={b.paid} token={b.token} gateways={gateways} paid={b.paid} deposit={b.deposit} total={b.total} currency={b.currency} returned={sp.paid === "1" && b.opened} notice={sp.failed ? "The payment page didn't open, and nothing was charged. Try again below." : sp.blocked ? "The payment window was blocked by your browser. Try again, or choose another way to pay." : ""} />}
      </aside>
    </div>
  );
}

export default function BookingPage(props: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white/60" />}>
      <Content {...props} />
    </Suspense>
  );
}
