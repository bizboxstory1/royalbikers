import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import PersonEditor from "../../people/PersonEditor";

export const metadata: Metadata = { title: "New person" };

async function Editor() {
  await requireAdmin();
  return <PersonEditor kind="team" item={null} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor />
    </Suspense>
  );
}
