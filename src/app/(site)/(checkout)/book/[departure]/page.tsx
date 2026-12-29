import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { io } from "next/cache";
import { lastDetails } from "@/lib/account/data";
import { customerEmail } from "@/lib/account/session";
import { getBookable } from "@/lib/bookings/data";
import { activeGateways } from "@/lib/payments/settings";
import BookForm from "./BookForm";

export const metadata: Metadata = { title: { absolute: "Book your ride | Royal Bikers" }, robots: { index: false } };

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
type Props = { params: Promise<{ departure: string }>; searchParams: Promise<{ riders?: string | string[] }> };

async function Content({ params, searchParams }: Props) {
  await io();
  const [{ departure }, sp] = await Promise.all([params, searchParams]);
  const [ride, gateways] = await Promise.all([getBookable(departure), activeGateways()]);
  if (!ride || !ride.seatsLeft || !gateways.length)
    return (
      <div className="max-w-2xl py-8">
        <h1 className={`${display} text-5xl leading-[0.95] sm:text-6xl`}>{!ride ? "This date isn't open for booking" : !ride.seatsLeft ? "This date is full" : "Online booking isn't open yet"}</h1>
        <p className="mt-4 text-lg">{ride && ride.seatsLeft ? "Message us and we will hold your seat." : "See which other dates still have seats."}</p>
        <Link href={ride ? `/availability?tour=${ride.slug}` : "/availability"} className="mt-6 inline-block rounded-full bg-[#1C2226] px-6 py-3 font-bold text-white hover:bg-black">
          See all dates
        </Link>
      </div>
    );
  const riders = Math.min(Math.max(1, Number.parseInt(String(sp.riders ?? "1"), 10) || 1), ride.seatsLeft, 20);
  const email = await customerEmail();
  const me = email ? await lastDetails(email) : null;
  return <BookForm key={`${ride.id}${email ?? ""}`} ride={ride} gateways={gateways} riders={riders} me={me} />;
}

export default function BookPage(props: Props) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-white/60" />}>
      <Content {...props} />
    </Suspense>
  );
}
