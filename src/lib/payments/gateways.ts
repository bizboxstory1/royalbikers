import "server-only";
import type { Creds } from "./settings";
import type { GatewayKey } from "./types";

/* Talks to Razorpay and Stripe over their REST APIs. Amounts are in pence, paise or cents. */

export class GatewayError extends Error {}
/** A payment the gateway says is complete. */
export type Settled = { ref: string; paymentId: string; amount: number; currency: string };

const basic = (user: string, pass: string) => `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;

async function call(url: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) });
  } catch {
    throw new GatewayError("The payment service did not answer.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new GatewayError(body?.error?.description || body?.error?.message || `The payment service answered with error ${res.status}.`);
  return body;
}

const razorpay = (c: Creds, path: string, data?: unknown) =>
  call(`https://api.razorpay.com/v1${path}`, {
    method: data ? "POST" : "GET",
    headers: { Authorization: basic(c.keyId, c.secret), ...(data ? { "Content-Type": "application/json" } : {}) },
    body: data ? JSON.stringify(data) : undefined,
  });

const stripe = (c: Creds, path: string, data?: Record<string, string>) =>
  call(`https://api.stripe.com/v1${path}`, {
    method: data ? "POST" : "GET",
    headers: { Authorization: `Bearer ${c.secret}`, ...(data ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: data ? new URLSearchParams(data) : undefined,
  });

export type Charge = { ref: string; bookingId: string; amount: number; currency: string; title: string; detail: string; email: string; returnUrl: string };

/** Opens a payment and gives back its id, plus the page to send the customer to (Stripe). */
export async function createPayment(gateway: GatewayKey, c: Creds, p: Charge): Promise<{ ref: string; url: string }> {
  if (gateway === "razorpay") {
    const o = await razorpay(c, "/orders", { amount: p.amount, currency: p.currency, receipt: p.ref, notes: { booking: p.ref } });
    return { ref: o.id, url: "" };
  }
  const s = await stripe(c, "/checkout/sessions", {
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": p.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(p.amount),
    "line_items[0][price_data][product_data][name]": p.title,
    "line_items[0][price_data][product_data][description]": p.detail,
    customer_email: p.email,
    client_reference_id: p.ref,
    "metadata[booking]": p.ref,
    "payment_intent_data[description]": `${p.ref}: ${p.title}`,
    "payment_intent_data[metadata][booking]": p.ref,
    success_url: `${p.returnUrl}?paid=1`,
    cancel_url: p.returnUrl,
    expires_at: String(Math.floor(Date.now() / 1000) + 35 * 60),
  });
  return { ref: s.id, url: s.url };
}

/** Asks the gateway itself whether a payment went through. */
export async function findSettled(gateway: GatewayKey, c: Creds, ref: string): Promise<Settled[]> {
  if (gateway === "stripe") {
    const s = await stripe(c, `/checkout/sessions/${encodeURIComponent(ref)}`);
    return s.payment_status === "paid" ? [{ ref, paymentId: String(s.payment_intent), amount: s.amount_total, currency: String(s.currency).toUpperCase() }] : [];
  }
  const { items = [] } = await razorpay(c, `/orders/${encodeURIComponent(ref)}/payments`);
  const out: Settled[] = [];
  for (const p of items as { id: string; status: string; amount: number; currency: string }[]) {
    let status = p.status;
    // money is only held until it is captured; most accounts do this by themselves
    if (status === "authorized") status = (await razorpay(c, `/payments/${p.id}/capture`, { amount: p.amount, currency: p.currency })).status;
    if (status === "captured") out.push({ ref, paymentId: p.id, amount: p.amount, currency: p.currency });
  }
  return out;
}

/** Closes a Stripe page the customer left, so it can't be paid later by mistake. */
export async function closePayment(gateway: GatewayKey, c: Creds, ref: string) {
  if (gateway === "stripe") await stripe(c, `/checkout/sessions/${encodeURIComponent(ref)}/expire`, {}).catch(() => {});
}

/** Read-only call that fails when the keys are wrong. */
export async function pingGateway(gateway: GatewayKey, c: Creds) {
  await (gateway === "razorpay" ? razorpay(c, "/orders?count=1") : stripe(c, "/checkout/sessions?limit=1"));
}
