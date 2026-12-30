import { io } from "next/cache";
import { sampleDay } from "@/lib/tracking/data";

/** The day shown on the phone in the home page's tracking section. The same for everybody, so it is cached for an hour. */
export async function GET() {
  await io();
  const day = await sampleDay();
  if (!day) return Response.json(null, { status: 404 });
  return Response.json(day, { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400", "X-Robots-Tag": "noindex" } });
}
