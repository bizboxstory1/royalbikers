"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { CURRENCIES } from "@/lib/tours/schema";
import { seal } from "@/lib/payments/crypto";
import { pingGateway } from "@/lib/payments/gateways";
import { getCreds } from "@/lib/payments/settings";
import { gatewayName, isGateway, type GatewayInput, type Mode } from "@/lib/payments/types";
import { PaymentGateway } from "@/models/PaymentGateway";

export type SaveGatewayResult = { ok: true; message: string; warning?: string } | { ok: false; error: string; fields: Record<string, string> };

const key = z.string().trim().max(300).refine((s) => !/\s/.test(s), "Remove the spaces from this key");
const keys = z.object({ keyId: key, secret: key, webhook: key });
const schema = z.object({ enabled: z.boolean(), mode: z.enum(["test", "live"]), currencies: z.array(z.enum(CURRENCIES)), test: keys, live: keys });

/** Empty secret boxes mean "keep the saved one". Secrets are encrypted before they reach the database. */
export async function saveGateway(gateway: string, input: GatewayInput): Promise<SaveGatewayResult> {
  const { email } = await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!isGateway(gateway) || !parsed.success) return { ok: false, error: "Please check the highlighted boxes.", fields: Object.fromEntries((parsed.error?.issues ?? []).map((i) => [i.path.join("."), i.message])) };
  const d = parsed.data;
  await connectDB();
  const old = await PaymentGateway.findOne({ key: gateway }).lean();

  const fields: Record<string, string> = {};
  for (const mode of ["test", "live"] as const) {
    const k = d[mode];
    if (gateway === "razorpay" && k.keyId && !k.keyId.startsWith(`rzp_${mode}_`)) fields[`${mode}.keyId`] = `A ${mode} Key ID starts with rzp_${mode}_`;
    if (gateway === "stripe" && k.secret && !new RegExp(`^(sk|rk)_${mode}_`).test(k.secret)) fields[`${mode}.secret`] = `A ${mode} secret key starts with sk_${mode}_`;
    if (gateway === "stripe" && k.webhook && !k.webhook.startsWith("whsec_")) fields[`${mode}.webhook`] = "A Stripe webhook secret starts with whsec_";
    // a different account needs its own secret
    if (gateway === "razorpay" && k.keyId && old?.[mode].keyId && k.keyId !== old[mode].keyId && !k.secret) fields[`${mode}.secret`] = "Add the secret that belongs to this new Key ID";
  }
  if (d.enabled) {
    if (gateway === "razorpay" && !d[d.mode].keyId) fields[`${d.mode}.keyId`] = "Add the Key ID to switch this on";
    if (!d[d.mode].secret && !old?.[d.mode].secret) fields[`${d.mode}.secret`] = "Add this key to switch payments on";
    if (!d.currencies.length) fields.currencies = "Choose at least one currency";
  }
  if (Object.keys(fields).length) return { ok: false, error: "Please check the highlighted boxes.", fields };

  const pack = (mode: Mode) => ({
    keyId: gateway === "razorpay" ? d[mode].keyId : "",
    secret: d[mode].secret ? seal(d[mode].secret) : (old?.[mode].secret ?? ""),
    webhook: d[mode].webhook ? seal(d[mode].webhook) : (old?.[mode].webhook ?? ""),
  });
  await PaymentGateway.updateOne({ key: gateway }, { enabled: d.enabled, mode: d.mode, currencies: d.currencies, test: pack("test"), live: pack("live"), updatedBy: email }, { upsert: true });
  updateTag("payments");
  refresh();

  const creds = await getCreds(gateway, d.mode);
  if (!creds) return { ok: true, message: "Saved." };
  try {
    await pingGateway(gateway, creds);
    return { ok: true, message: `Saved. ${gatewayName(gateway)} accepted the ${d.mode} keys.` };
  } catch (err) {
    return { ok: true, message: "Saved.", warning: `${gatewayName(gateway)} did not accept the ${d.mode} keys: ${(err as Error).message}` };
  }
}
