import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/* Old WordPress links: send them to the new tour page, set by the admin under SEO → old links. */
async function oldLink(request: NextRequest) {
  try {
    const map = (await fetch(new URL("/api/redirects", request.url)).then((r) => r.json())) as Record<string, string>;
    const key = request.nextUrl.pathname.toLowerCase().replace(/\/+$/, "");
    const to = map[key];
    if (to) return NextResponse.redirect(new URL(to, request.url), 308);
  } catch {}
  // an old tour link with no new page yet: show all tours instead of an error (temporary, so Google keeps checking)
  return NextResponse.redirect(new URL("/tours", request.url), 307);
}

/* Quick login check before any /admin page loads. Server Actions check again with requireAdmin(). */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!pathname.startsWith("/admin")) return oldLink(request);

  const signedIn = Boolean(await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value).catch(() => null));
  const onLogin = pathname === "/admin/login";

  if (!signedIn && !onLogin) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (signedIn && onLogin) return NextResponse.redirect(new URL("/admin", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*", "/upcoming-tours/:path*"] };
