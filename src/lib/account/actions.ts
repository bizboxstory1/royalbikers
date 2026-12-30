"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { emailReady, sendEmail } from "@/lib/email";
import { shell } from "@/lib/enquiries/emails";
import { familyCode } from "@/lib/tracking/data";
import { Booking } from "@/models/Booking";
import { SignIn } from "@/models/SignIn";
import { remember } from "./customers";
import { endSession, same, secretHash, startSession } from "./session";

/* Public: anyone can call these. Answers never tell whether an email address has bookings. */

export type Answer = { ok: true } | { ok: false; error: string };

const MINUTE = 60 * 1000;
const CODE_LIFE = 15 * MINUTE;
const emailSchema = z.string().trim().toLowerCase().max(160).pipe(z.email());
const BAD_EMAIL = "Please check your email address";
const TOO_MANY = "Too many tries. Please wait 15 minutes and try again.";
const DOWN = "Something went wrong on our side. Please try again in a minute.";

async function senderId() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return secretHash("sender", ip);
}
const since = (ms: number) => ({ $gte: new Date(Date.now() - ms) });

export async function sendCode(input: string): Promise<Answer> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: BAD_EMAIL };
  const email = parsed.data;
  const dev = process.env.NODE_ENV === "development";
  if (!emailReady() && !dev) return { ok: false, error: "Sign-in by email isn't available right now. Use your booking number instead." };
  try {
    await connectDB();
    const sender = await senderId();
    const [recent, today, mine] = await Promise.all([
      SignIn.countDocuments({ kind: "code", email, at: since(CODE_LIFE) }),
      SignIn.countDocuments({ kind: "code", email }),
      SignIn.countDocuments({ kind: "code", sender, at: since(CODE_LIFE) }),
    ]);
    if (recent >= 3 || today >= 12 || mine >= 10) return { ok: false, error: TOO_MANY };

    const code = String(randomInt(1_000_000)).padStart(6, "0");
    await SignIn.create({ kind: "code", email, sender, hash: secretHash("code", `${email}|${code}`) });
    if (!emailReady()) {
      console.log(`[dev only] sign-in code for ${email}: ${code}`);
      return { ok: true };
    }
    await sendEmail({
      to: [email],
      subject: `${code} is your Royal Bikers sign-in code`,
      html: shell(`<p style="margin:0">Your sign-in code is:</p><p style="font-size:34px;font-weight:bold;letter-spacing:6px;margin:16px 0">${code}</p><p style="margin:0">It works for 15 minutes. If you didn't ask for it, you can ignore this email.</p>`),
      text: `Your Royal Bikers sign-in code is ${code}\n\nIt works for 15 minutes. If you didn't ask for it, you can ignore this email.`,
    });
    return { ok: true };
  } catch (err) {
    console.error("Sign-in code not sent:", err);
    return { ok: false, error: DOWN };
  }
}

export async function checkCode(input: string, typed: string): Promise<Answer> {
  const parsed = emailSchema.safeParse(input);
  const code = String(typed).replace(/\D/g, "");
  if (!parsed.success) return { ok: false, error: BAD_EMAIL };
  const wrong = { ok: false as const, error: "That code isn't right, or it has expired." };
  if (code.length !== 6) return wrong;
  const email = parsed.data;
  try {
    await connectDB();
    // only the newest code counts, and every look at it uses up one of its five tries
    const last = await SignIn.findOne({ kind: "code", email }).sort({ at: -1 }).lean();
    if (!last) return wrong;
    const row = await SignIn.findOneAndUpdate({ _id: last._id, used: false, tries: { $lt: 5 }, at: since(CODE_LIFE) }, { $inc: { tries: 1 } }).lean();
    if (!row || !same(row.hash, secretHash("code", `${email}|${code}`))) return wrong;
    const mine = await SignIn.findOneAndUpdate({ _id: row._id, used: false }, { used: true });
    if (!mine) return wrong;
    await remember(email, { lastSignIn: new Date() });
    await startSession(email);
    return { ok: true };
  } catch (err) {
    console.error("Sign-in failed:", err);
    return { ok: false, error: DOWN };
  }
}

type Found = { ok: true; href: string } | { ok: false; error: string };
type Match = { token: string; status: string; departure: unknown };

/** For guests: booking number and email together open the booking. */
export async function findBooking(number: string, input: string): Promise<Found> {
  return find(number, input, async (b) => ({ ok: true, href: `/booking/${b.token}` }));
}

/** The same two things open the live map of the tour. */
export async function findTracking(number: string, input: string): Promise<Found> {
  return find(number, input, async (b) => {
    const code = b.status === "confirmed" ? await familyCode(String(b.departure)) : null;
    return code ? { ok: true, href: `/track/${code}` } : { ok: false, error: "This booking isn't paid or has been cancelled, so it has no live map." };
  });
}

async function find(number: string, input: string, open: (b: Match) => Promise<Found>): Promise<Found> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: BAD_EMAIL };
  const email = parsed.data;
  const ref = `RB-${String(number).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^RB(?=.{6}$)/, "")}`;
  try {
    await connectDB();
    const sender = await senderId();
    const [mine, theirs] = await Promise.all([SignIn.countDocuments({ kind: "find", sender, at: since(CODE_LIFE) }), SignIn.countDocuments({ kind: "find", email, at: since(CODE_LIFE) })]);
    if (mine >= 10 || theirs >= 10) return { ok: false, error: TOO_MANY };
    await SignIn.create({ kind: "find", email, sender });
    const b = await Booking.findOne({ ref, email }).select("token status departure").lean();
    if (!b) return { ok: false, error: "We can't find a booking with that number and email." };
    return await open(b);
  } catch (err) {
    console.error("Booking lookup failed:", err);
    return { ok: false, error: DOWN };
  }
}

export async function signOut() {
  await endSession();
  redirect("/account");
}
