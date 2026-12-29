import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import Image from "@/components/Image";
import { signOut } from "@/lib/account/actions";
import { bookingsOf, type AccountBooking } from "@/lib/account/data";
import { customerEmail } from "@/lib/account/session";
import { cash } from "@/lib/bookings/schema";
import { emailReady } from "@/lib/email";
import { getTourCards } from "@/lib/tours/data";
import SignInForms from "./SignInForms";

export const metadata: Metadata = { title: { absolute: "My bookings | Royal Bikers" }, robots: { index: false } };

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Card({ b, image, past }: { b: AccountBooking; image?: string; past?: boolean }) {
  const left = Math.max(0, b.total - b.paid);
  const [state, tint] = b.status === "cancelled" ? ["Cancelled", "bg-[#1C2226]/10"] : b.status === "pending" ? ["Not paid yet", "bg-[#F4B223]"] : left ? ["Booked", "bg-[#F4B223]"] : ["Paid in full", "bg-[#1E3B34] text-white"];
  return (
    <li className="grid grid-cols-1 overflow-hidden rounded-[1.75rem] bg-white sm:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className={`relative min-h-36 bg-[#1C2226] ${past ? "grayscale" : ""}`}>{image && <Image src={image} alt="" fill sizes="(min-width: 640px) 288px, 100vw" className="object-cover" />}</div>
      <div className="flex flex-wrap items-end justify-between gap-5 p-5 sm:p-7">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className={`rounded-full px-3 py-1 ${tint}`}>{state}</span>
            {b.test && <span className="rounded-full bg-[#FBE6B4] px-3 py-1">Test booking</span>}
          </p>
          <h3 className={`${display} mt-3 text-3xl leading-none sm:text-4xl`}>{b.tourName}</h3>
          <p className="mt-2 text-lg">{`${day(b.start)} to ${day(b.end)}`}</p>
          <p className="mt-1 text-[#1C2226]/75">{b.items.map((i) => `${i.qty} x ${i.label}`).join(", ")}</p>
          <p className="mt-1 tabular-nums text-[#1C2226]/75" translate="no">{b.ref}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:items-end">
          {b.status !== "cancelled" && <p className="text-lg font-bold tabular-nums">{left ? <span>{`${cash(left, b.currency)} left to pay`}</span> : <span>Nothing left to pay</span>}</p>}
          <Link href={`/booking/${b.token}`} className={`rounded-full px-6 py-3 text-center font-bold transition ${b.canPay ? "bg-[#EF7F1A] hover:bg-[#F4B223]" : "bg-[#1C2226] text-white hover:bg-black"}`}>
            {b.canPay ? "See booking and pay" : "See booking"}
          </Link>
        </div>
      </div>
    </li>
  );
}

async function Content() {
  const email = await customerEmail();
  const h1 = `${display} text-5xl leading-[0.92] sm:text-7xl`;
  if (!email)
    return (
      <>
        <h1 className={h1}>My bookings</h1>
        <p className="mb-8 mt-3 max-w-xl text-lg">See your tours, your payments and what is left to pay.</p>
        <SignInForms byEmail={emailReady() || process.env.NODE_ENV === "development"} />
      </>
    );
  const [{ upcoming, past }, { tours }] = await Promise.all([bookingsOf(email), getTourCards()]);
  const image = Object.fromEntries(tours.map((t) => [t.slug, t.image]));
  const h2 = `${display} mb-4 mt-10 text-3xl sm:text-4xl`;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h1 className={h1}>My bookings</h1>
        <form action={signOut} className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="break-all" translate="no">{email}</span>
          <button className="font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">Sign out</button>
        </form>
      </div>
      {!upcoming.length && (
        <div className="mt-8 rounded-[1.75rem] bg-white p-6 sm:p-10">
          <h2 className={`${display} text-3xl sm:text-4xl`}>No rides coming up</h2>
          <p className="mt-2 max-w-xl text-lg">Bookings made with this email address show up here. Used another one? Sign out and sign in with that.</p>
          <Link href="/tours" className="mt-6 inline-block rounded-full bg-[#EF7F1A] px-6 py-3 font-bold hover:bg-[#F4B223]">See all tours</Link>
        </div>
      )}
      {upcoming.length > 0 && (
        <section>
          <h2 className={h2}>Coming up</h2>
          <ul className="grid gap-4">{upcoming.map((b) => <Card key={b.ref} b={b} image={image[b.tourSlug]} />)}</ul>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h2 className={h2}>Past and cancelled</h2>
          <ul className="grid gap-4">{past.map((b) => <Card key={b.ref} b={b} image={image[b.tourSlug]} past />)}</ul>
        </section>
      )}
    </>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white/60" />}>
      <Content />
    </Suspense>
  );
}
