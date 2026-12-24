import type { Metadata } from "next";
import { Suspense } from "react";
import PostEditor from "../loader";

export const metadata: Metadata = { title: "Edit post" };

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  return <PostEditor id={(await params).id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor params={params} />
    </Suspense>
  );
}
