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

// old pages that moved or became part of another page
const oldPages = {
  "terms-conditions-ride": "terms-conditions",
  "terms-of-service": "terms-conditions",
  "agreement-between-user-royal-bikers": "terms-conditions",
  refund_returns: "refund-policy",
  "who-we-are": "about",
  events: "about",
  "get-in-touch": "contact",
  "customise-my-tours": "contact",
  "customise-my-tour": "contact",
};

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1200, 1920, 2560],
    minimumCacheTTL: 2678400, // 31 days
    // Cloudinary photos use their own loader (src/components/Image.tsx), so no remotePatterns
  },
  // Until the real domain is connected this is a test copy of royalbikers.com. Google must not list
  // both, so the copy asks to be left out. It stops by itself once the address is no longer vercel.app.
  async headers() {
    const set = process.env.NEXT_PUBLIC_SITE_URL ?? "";
    const site = set && !/localhost|127\./.test(set) ? set : (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "");
    return process.env.VERCEL && /\.vercel\.app\/?$/.test(site) ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }] : [];
  },
  async redirects() {
    return oldPosts.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true })).concat(
      Object.entries(oldPages).map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true })),
    );
  },
  // /de, /fr and /es: a page is sent out translated, while Next's own requests (moving between pages,
  // sending a form) go to the real page behind it
  async rewrites() {
    const source = "/:lang(de|fr|es)/:path*";
    return {
      beforeFiles: [
        { source, has: [{ type: "header", key: "rsc" }], destination: "/:path*" },
        { source, has: [{ type: "header", key: "next-action" }], destination: "/:path*" },
        { source, destination: "/api/translated/:lang/:path*" },
      ],
      afterFiles: [],
      fallback: [],
    };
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
