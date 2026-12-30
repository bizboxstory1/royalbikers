import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { getContact } from "@/lib/contact/data";
import { telLink } from "@/lib/contact/schema";
import { SITE_URL } from "@/lib/site";
import { liveTour } from "@/lib/tracking/data";
import LiveTrack from "./LiveTrack";

// the address is private to the riders' families, so it must not leak to other sites or to Google
export const metadata: Metadata = { title: { absolute: "Live tour map | Royal Bikers" }, robots: { index: false }, referrer: "no-referrer" };

async function Content({ params }: { params: Promise<{ code: string }> }) {
  await io();
  const { code } = await params;
  const [found, contact] = await Promise.all([liveTour(code), getContact()]);
  if (!found) notFound();
  return <LiveTrack code={code} tour={found.tour} first={found.live} url={`${SITE_URL}/track/${code}`} phone={contact.indiaPhone} phoneLink={telLink(contact.indiaPhone)} />;
}

export default function TrackPage(props: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<div className="h-[70svh] animate-pulse rounded-3xl bg-white/60" />}>
      <Content {...props} />
    </Suspense>
  );
}
