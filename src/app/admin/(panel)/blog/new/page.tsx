import type { Metadata } from "next";
import { Suspense } from "react";
import PostEditor from "../loader";

export const metadata: Metadata = { title: "New post" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <PostEditor id={null} />
    </Suspense>
  );
}
