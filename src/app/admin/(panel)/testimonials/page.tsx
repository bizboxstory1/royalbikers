import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { adminListTestimonials } from "@/lib/people/data";
import { adminListTours } from "@/lib/tours/data";
import { display } from "../../ui";
import PeopleManager from "../people/PeopleManager";

export const metadata: Metadata = { title: "Testimonials" };

async function List() {
  await requireAdmin();
  const [items, tours] = await Promise.all([adminListTestimonials(), adminListTours()]);
  return <PeopleManager kind="testimonials" items={items} tours={tours.map((t) => ({ id: t.id, title: t.title }))} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Testimonials</h1>
      <p className="mb-6 mt-2 text-[#1C2226]/65">What riders say about their trip, shown on the home page and on tour pages.</p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List />
      </Suspense>
    </div>
  );
}
