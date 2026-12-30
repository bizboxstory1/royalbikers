import { liveTour } from "@/lib/tracking/data";

/** The family's page asks here every 30 seconds. A short shared cache keeps many viewers from asking the database. */
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const found = await liveTour((await params).code);
  if (!found) return Response.json(null, { status: 404 });
  return Response.json(found.live, { headers: { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=20", "X-Robots-Tag": "noindex" } });
}
