import { MainFooter, SiteHeader } from "@/components/design/SiteChrome";
import { saira } from "@/lib/fonts";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PostBody from "@/components/blog/PostBody";
import { requireAdmin } from "@/lib/auth";
import { adminGetPost } from "@/lib/blog/data";

export const metadata: Metadata = { title: "Post preview" };

/* A post exactly as visitors will see it, drafts included. Only for signed-in admins. */
async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const post = await adminGetPost(id);
  if (!post) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#F4B223] px-4 py-2 text-center text-sm font-semibold">
        <span>{post.status === "published" ? "Preview. This post is live on the website." : "Preview. This post is a draft, so visitors can't see it yet."}</span>
        <Link href={`/admin/blog/${id}`} className="underline underline-offset-4">
          Back to editing
        </Link>
      </div>
      <div className="relative">
        <SiteHeader />
        <PostBody post={post} />
      </div>
      <MainFooter />
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <Suspense fallback={<div className="min-h-[70svh] animate-pulse bg-[#1C2226]" />}>
        <Preview params={params} />
      </Suspense>
    </div>
  );
}
