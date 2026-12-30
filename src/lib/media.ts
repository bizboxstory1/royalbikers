import "server-only";
import { after } from "next/server";
import { BlogPost } from "@/models/BlogPost";
import { SitePage } from "@/models/SitePage";
import { TeamMember } from "@/models/TeamMember";
import { Testimonial } from "@/models/Testimonial";
import { Tour } from "@/models/Tour";
import { getCloudinary, uploadFolder } from "./cloudinary";

/** Cloudinary ids of every uploaded picture in a tour, post, person or page, also inside its text. */
export function picturesIn(doc: unknown): Set<string> {
  const text = JSON.stringify(doc ?? null);
  const root = uploadFolder("");
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
  const found = new Set<string>();
  for (const [url] of text.matchAll(/https:\/\/res\.cloudinary\.com\/[^"'\s<>\\)]+/g)) {
    if (!url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`)) continue;
    const at = url.indexOf(`/${root}`);
    if (at < 0) continue;
    try {
      found.add(decodeURIComponent(url.slice(at + 1).split(/[?#]/)[0]).replace(/\.[a-z0-9]+$/i, ""));
    } catch {}
  }
  return found;
}

/**
 * Call after a save or delete with the old version, and the new one if there is one. Pictures that
 * were taken out are deleted from Cloudinary, unless something else on the website still shows them.
 */
export function deleteUnusedPictures(before: unknown, now: unknown = null) {
  const kept = picturesIn(now);
  const gone = [...picturesIn(before)].filter((id) => !kept.has(id));
  if (!gone.length) return;
  after(async () => {
    try {
      const docs = await Promise.all([
        Tour.find().select("-route").lean(),
        BlogPost.find().lean(),
        TeamMember.find().lean(),
        Testimonial.find().lean(),
        SitePage.find().lean(),
      ]);
      const used = picturesIn(docs);
      const unused = gone.filter((id) => !used.has(id));
      // Cloudinary takes at most 100 at a time
      for (let i = 0; i < unused.length; i += 100) await getCloudinary().api.delete_resources(unused.slice(i, i + 100), { invalidate: true });
    } catch (err) {
      console.error("Unused pictures were not deleted:", gone, err); // the save itself is done
    }
  });
}
