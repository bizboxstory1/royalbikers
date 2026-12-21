import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "./session";

/**
 * Call at the top of every admin Server Action (and any admin data read).
 * The proxy only does a quick check before pages load; this is the real one.
 */
export async function requireAdmin() {
  const jar = await cookies();
  await io(); // the expiry check reads the clock, so it must run per request
  const email = await verifySessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!email) redirect("/admin/login");
  return { email };
}
