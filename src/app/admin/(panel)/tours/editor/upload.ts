"use client";

import { signUpload } from "../actions";
import type { TourImage } from "@/lib/tours/schema";

/** Uploads one file straight from the browser to Cloudinary, signed by our server. */
export async function uploadImage(file: File, folder: "tours" | "itinerary" | "seo", onProgress?: (pct: number) => void): Promise<TourImage> {
  const sig = await signUpload(folder);
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("timestamp", String(sig.timestamp));
  body.append("folder", sig.folder);
  body.append("signature", sig.signature);

  const json = await new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const res = JSON.parse(xhr.responseText || "{}");
      if (xhr.status >= 200 && xhr.status < 300) resolve(res);
      else reject(new Error(res?.error?.message ?? "Upload failed"));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your internet connection."));
    xhr.send(body);
  });

  const name = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
  return {
    url: String(json.secure_url),
    publicId: String(json.public_id),
    alt: name,
    width: Number(json.width) || undefined,
    height: Number(json.height) || undefined,
  };
}

/** Smaller Cloudinary rendition for previews; other URLs pass through. */
export function thumb(url: string, w = 480) {
  return url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/f_auto,q_auto,c_fill,w_${w}/`) : url;
}
