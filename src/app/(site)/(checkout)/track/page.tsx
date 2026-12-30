import type { Metadata } from "next";
import Link from "@/components/Link";
import FindForm from "./FindForm";

export const metadata: Metadata = { title: { absolute: "Track my tour | Royal Bikers" }, description: "Open the live map of your Royal Bikers tour with your booking number and email." };

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";

export default function FindTrackPage() {
  return (
    <div className="max-w-2xl">
      <h1 className={`${display} text-5xl leading-[0.92] sm:text-7xl`}>Track my tour</h1>
      <p className="mb-8 mt-3 text-lg">Open the live map of your tour, then send its link to the people at home. They need no app and no login.</p>
      <FindForm />
      <p className="mt-6">
        <Link href="/track/demo" className="font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">See a sample map</Link>
      </p>
    </div>
  );
}
