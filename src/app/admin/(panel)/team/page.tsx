import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { adminListTeam } from "@/lib/people/data";
import { display } from "../../ui";
import PeopleManager from "../people/PeopleManager";

export const metadata: Metadata = { title: "Team" };

async function List() {
  await requireAdmin();
  return <PeopleManager kind="team" items={await adminListTeam()} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Team</h1>
      <p className="mb-6 mt-2 text-[#1C2226]/65">The people riders meet on the website. The first person gets the largest photo.</p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List />
      </Suspense>
    </div>
  );
}
