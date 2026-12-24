"use client";

import NextImage, { type ImageProps } from "next/image";
import { cloudinaryLoader, isCloudinary } from "@/lib/cloudinary-loader";

/** Next's Image. Cloudinary photos are resized by Cloudinary, everything else by Next. */
export default function Image({ alt, ...props }: ImageProps) {
  return <NextImage alt={alt} {...props} loader={isCloudinary(props.src) ? cloudinaryLoader : undefined} />;
}
