/* Cloudinary resizes its own photos, so Next asks it for each width instead of resizing them a second time.
   Everything else goes through Next's own image optimizer. */
export function cloudinaryLoader({ src, width }: { src: string; width: number }) {
  const m = /^(.*\/upload\/)((?:[a-z]{1,3}_[^/]+\/)?)(.*)$/.exec(src);
  if (!m) return src;
  const w = Number(/\bw_(\d+)/.exec(m[2])?.[1]);
  const h = Number(/\bh_(\d+)/.exec(m[2])?.[1]);
  const face = m[2].includes("g_face") ? ",g_face" : "";
  // a set shape stays that shape; otherwise the whole photo, never larger than the original
  const size = w && h ? `c_fill${face},w_${width},h_${Math.round((width * h) / w)}` : `c_limit,w_${width}`;
  return `${m[1]}f_auto,q_auto,${size}/${m[3]}`;
}

export const isCloudinary = (src: unknown): src is string => typeof src === "string" && src.startsWith("https://res.cloudinary.com/");
