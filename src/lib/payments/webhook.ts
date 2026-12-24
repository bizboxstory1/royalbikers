import "server-only";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { settle } from "@/lib/bookings/core";
import { sendBookingEmails } from "@/lib/bookings/emails";
import { getCreds } from "./settings";
import type { Settled } from "./gateways";
import type { GatewayKey, Mode } from "./types";

/** Finds which mode's secret signed this message. null: nobody we trust. */
export async function signedBy(gateway: GatewayKey, matches: (secret: string) => boolean): Promise<Mode | null> {
  for (const mode of ["live", "test"] as const) {
    const secret = (await getCreds(gateway, mode))?.webhook;
    if (secret && matches(secret)) return mode;
  }
  return null;
}

export async function record(gateway: GatewayKey, mode: Mode, p: Settled) {
  const news = await settle(gateway, mode === "test", p);
  if (!news) return;
  revalidateTag("tours", { expire: 0 });
  after(() => sendBookingEmails(news));
}
