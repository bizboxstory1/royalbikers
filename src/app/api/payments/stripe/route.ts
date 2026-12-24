import { hmacHex, sameHex } from "@/lib/payments/crypto";
import { record, signedBy } from "@/lib/payments/webhook";

/** Stripe tells us here when a payment completes, even if the customer closed the page. */
export async function POST(req: Request) {
  const raw = await req.text();
  const parts = (req.headers.get("stripe-signature") ?? "").split(",").map((p) => p.split("=", 2));
  const t = parts.find(([k]) => k === "t")?.[1] ?? "";
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v ?? "");
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return new Response("Bad signature", { status: 400 });
  const mode = await signedBy("stripe", (secret) => {
    const want = hmacHex(secret, `${t}.${raw}`);
    return sigs.some((s) => sameHex(s, want));
  });
  if (!mode) return new Response("Bad signature", { status: 400 });

  const event = JSON.parse(raw);
  const s = event.data?.object;
  if ((event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") && s?.payment_status === "paid")
    await record("stripe", mode, { ref: s.id, paymentId: String(s.payment_intent), amount: s.amount_total, currency: String(s.currency).toUpperCase() });
  return Response.json({ received: true });
}
