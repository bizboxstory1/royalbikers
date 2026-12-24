/** The website's own address, for canonical links, schema and share images. Server only.
    On Vercel a leftover localhost value is ignored, so Google never sees it. */
const set = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = set && !(process.env.VERCEL && /\/\/(localhost|127\.)/.test(set)) ? set : vercel ? `https://${vercel}` : "https://royalbikers.com";
