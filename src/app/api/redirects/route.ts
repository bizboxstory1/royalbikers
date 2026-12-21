import { getRedirects } from "@/lib/tours/data";

/* Used by the proxy to send old royalbikers.com links to the new pages. */
export async function GET() {
  return Response.json(await getRedirects().catch(() => ({})));
}
