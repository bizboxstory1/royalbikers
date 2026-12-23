import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminGetMember } from "@/lib/people/data";
import PersonEditor from "../../people/PersonEditor";

export const metadata: Metadata = { title: "Edit person" };

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const item = await adminGetMember(id);
  if (!item) notFound();
  // the key gives the form a fresh start whenever the saved entry has changed
  return <PersonEditor key={JSON.stringify(item)} kind="team" item={item} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor params={params} />
    </Suspense>
  );
}
