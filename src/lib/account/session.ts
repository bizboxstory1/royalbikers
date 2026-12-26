import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { requireEnv } from "@/lib/env";

/* The customer's sign-in. Separate from the admin's: other cookie, and "customer|" is part of
   what gets signed, so a customer's cookie can never pass as an admin's. */
const COOKIE = "rb_customer";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const secretHash = (kind: string, text: string) => createHmac("sha256", requireEnv("AUTH_SECRET")).update(`${kind}|${text}`).digest("base64url");
export const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function startSession(email: string) {
  const payload = `${Buffer.from(email).toString("base64url")}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  (await cookies()).set(COOKIE, `${payload}.${secretHash("customer", payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in customer's email, or null for a guest. */
export async function customerEmail(): Promise<string | null> {
  const jar = await cookies();
  await io(); // the expiry check reads the clock
  const [user, exp, sig] = (jar.get(COOKIE)?.value ?? "").split(".");
  if (!user || !exp || !sig || !(Number(exp) > Date.now() / 1000)) return null;
  try {
    return same(Buffer.from(sig).toString(), secretHash("customer", `${user}.${exp}`)) ? Buffer.from(user, "base64url").toString() : null;
  } catch {
    return null;
  }
}
