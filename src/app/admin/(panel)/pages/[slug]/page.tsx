import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { readInfoPage } from "@/lib/pages/data";
import { pageInfo, pageSchema } from "@/lib/pages/schema";
import PageEditor from "../PageEditor";

export const metadata: Metadata = { title: "Edit page" };

async function Editor({ params }: { params: Promise<{ slug: string }> }) {
  const info = pageInfo((await params).slug);
  await requireAdmin();
  if (!info) notFound();
  const initial = pageSchema.parse((await readInfoPage(info.slug)) ?? { title: info.name });
  return <PageEditor key={info.slug} slug={info.slug} faqs={info.kind === "faqs"} initial={initial} />;
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor params={params} />
    </Suspense>
  );
}
