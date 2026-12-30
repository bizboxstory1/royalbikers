"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { secretHash } from "@/lib/account/session";
import { connectDB } from "@/lib/db";
import { SignIn } from "@/models/SignIn";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export type LoginState = { error?: string; email?: string };

const digest = (s: string) => createHash("sha256").update(s).digest();
const matches = (input: string, expected: string) => timingSafeEqual(digest(input), digest(expected));

const MAX_TRIES = 8;
const WINDOW_MS = 15 * 60 * 1000;

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!adminEmail || !adminPassword) {
    return { error: "Admin login is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD to .env.local.", email };
  }
  // eight tries in 15 minutes from one connection. The try is written down first, so sending many at once doesn't help
  const sender = secretHash("sender", (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown");
  try {
    await connectDB();
    await SignIn.create({ kind: "admin", email: "admin", sender });
    if ((await SignIn.countDocuments({ kind: "admin", sender, at: { $gte: new Date(Date.now() - WINDOW_MS) } })) > MAX_TRIES) return { error: "Too many tries. Please wait 15 minutes and try again.", email };
  } catch (err) {
    console.error("Admin sign-in could not be checked:", err);
    return { error: "The database can't be reached right now. Please try again in a minute.", email };
  }

  // check both, always, so a wrong email and a wrong password take the same time
  const ok = matches(email, adminEmail) && matches(password, adminPassword);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "That email and password don't match.", email };
  }

  await SignIn.deleteMany({ kind: "admin", sender }).catch(() => {});
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(adminEmail), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
