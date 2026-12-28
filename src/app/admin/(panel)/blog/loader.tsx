import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminAuthors, adminGetPost, adminListPosts } from "@/lib/blog/data";
import { postSchema, type PostInput } from "@/lib/blog/schema";
import { getTourCards } from "@/lib/tours/data";
import BlogEditor from "./BlogEditor";
import { SITE_URL } from "@/lib/site";
import { readContact } from "@/lib/contact/data";

const blank = (): PostInput => ({ ...postSchema.parse({ title: "New post", slug: "new-post", date: new Date().toISOString().slice(0, 10) }), title: "", slug: "" });

/** Loads everything the editor needs, for a new post (id null) or a saved one. */
export default async function PostEditor({ id }: { id: string | null }) {
  await requireAdmin();
  const [found, authors, { tours }, posts] = await Promise.all([id ? adminGetPost(id) : null, adminAuthors(), getTourCards(), adminListPosts()]);
  if (id && !found) notFound();
  // keep only what the form edits
  const initial = found ? postSchema.parse(found) : blank();
  return (
    <BlogEditor
      key={id ?? "new"}
      id={id}
      initial={initial}
      authors={authors}
      tours={tours.map((t) => ({ slug: t.slug, name: t.name }))}
      categories={[...new Set(posts.map((p) => p.category).filter(Boolean))].sort()}
      site={SITE_URL}
      contact={await readContact()}
    />
  );
}
