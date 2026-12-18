import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "./env";

let configured = false;

/** Cloudinary SDK, configured from env on first use. Server only: it holds the API secret. */
export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: requireEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"),
      api_key: requireEnv("CLOUDINARY_API_KEY"),
      api_secret: requireEnv("CLOUDINARY_API_SECRET"),
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

/** Folder all uploads go into, e.g. royalbikers/tours. */
export const uploadFolder = (sub: string) => `${process.env.CLOUDINARY_FOLDER || "royalbikers"}/${sub}`;
