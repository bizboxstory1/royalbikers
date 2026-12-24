import type { NextConfig } from "next";

// posts from the old website, which lived at the top level
const oldPosts = [
  "royal-enfield-motorcycle-tours-india-from-uk",
  "winter-motorcycle-tours-uk-riders",
  "motorcycle-adventures-from-scotland-to-the-himalayas",
  "ladakh-vs-spiti-valley-motorcycle-tour",
  "abr-festival-2026",
  "riding-royal-enfield-india-himalayas",
  "riding-umling-la-royal-enfield-himalayan-uk-rider-guide",
  "uk-riders-motorcycle-tours-india-winter-escape",
  "kerala-motorcycle-tour-for-uk-rider",
  "himalayan-motorcycle-tour-from-uk",
  "best-motorcycle-tours-in-india-for-uk-riders-over-45",
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return oldPosts.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
