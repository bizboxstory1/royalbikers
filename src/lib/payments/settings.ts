import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { PaymentGateway } from "@/models/PaymentGateway";
import { CURRENCIES } from "@/lib/tours/schema";
import { open } from "./crypto";
import { GATEWAYS, type AdminGateway, type AdminKeys, type GatewayKey, type Mode, type PublicGateway } from "./types";

export type Creds = { keyId: string; secret: string; webhook: string };

/** Working keys for one gateway and mode, or null. */
export async function getCreds(key: GatewayKey, mode: Mode): Promise<Creds | null> {
  await connectDB();
  const g = await PaymentGateway.findOne({ key }).lean();
  const k = g?.[mode];
  const secret = open(k?.secret);
  if (!k || !secret || (key === "razorpay" && !k.keyId)) return null;
  return { keyId: k.keyId, secret, webhook: open(k.webhook) ?? "" };
}

/** Gateways that are switched on and have keys. Always fresh. */
export async function activeGateways(): Promise<PublicGateway[]> {
  await connectDB();
  const docs = await PaymentGateway.find({ enabled: true }).lean();
  const out: PublicGateway[] = [];
  for (const { key } of GATEWAYS) {
    const g = docs.find((d) => d.key === key);
    if (g && (await getCreds(key, g.mode))) out.push({ key, test: g.mode === "test", currencies: CURRENCIES.filter((c) => g.currencies.includes(c)) });
  }
  return out;
}

/** Can customers book and pay online? Decides where the Book buttons go. */
export async function onlineBooking(): Promise<boolean> {
  "use cache";
  cacheTag("payments");
  cacheLife("hours");
  return (await activeGateways()).length > 0;
}

const mask = (s: string | null) => (s ? s.slice(-4) : "");

export async function adminGateways(): Promise<AdminGateway[]> {
  await connectDB();
  const docs = await PaymentGateway.find().lean();
  const keys = (k?: Creds): AdminKeys => {
    const secret = open(k?.secret);
    const webhook = open(k?.webhook);
    return { keyId: k?.keyId ?? "", secret: mask(secret), webhook: mask(webhook), broken: secret === null || webhook === null };
  };
  return GATEWAYS.map(({ key }) => {
    const g = docs.find((d) => d.key === key);
    return {
      key,
      enabled: g?.enabled ?? false,
      mode: g?.mode ?? "test",
      currencies: g ? CURRENCIES.filter((c) => g.currencies.includes(c)) : key === "razorpay" ? ["GBP", "INR", "USD", "EUR"] : ["GBP", "USD", "EUR"],
      test: keys(g?.test),
      live: keys(g?.live),
      updatedBy: g?.updatedBy ?? "",
      updatedAt: g?.updatedAt ? new Date(g.updatedAt).toISOString() : "",
    };
  });
}
