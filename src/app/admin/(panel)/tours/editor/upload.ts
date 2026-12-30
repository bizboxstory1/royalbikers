"use client";

import { useSyncExternalStore } from "react";
import { signUpload, type UploadSub } from "../actions";
import type { TourImage } from "@/lib/tours/schema";
export { thumb } from "@/lib/images";

/* Saving in the middle of an upload would lose the photo, so the Save buttons wait for this. */
let running = 0;
const listeners = new Set<() => void>();
const count = (n: number) => {
  running += n;
  listeners.forEach((l) => l());
};
export const isUploading = () => running > 0;
export const useUploading = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    isUploading,
    () => false,
  );

export async function uploadImage(file: File, folder: UploadSub, onProgress?: (pct: number) => void): Promise<TourImage> {
  count(1);
  try {
    return await send(file, folder, onProgress);
  } finally {
    // a moment longer, so the form has the photo before Save opens again
    setTimeout(() => count(-1), 150);
  }
}

/** Uploads one file straight from the browser to Cloudinary, signed by our server. */
async function send(file: File, folder: UploadSub, onProgress?: (pct: number) => void): Promise<TourImage> {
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
