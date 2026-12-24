import { hmacHex, sameHex } from "@/lib/payments/crypto";
import { record, signedBy } from "@/lib/payments/webhook";

/** Razorpay tells us here when a payment is captured, even if the customer closed the page. */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  const mode = await signedBy("razorpay", (secret) => sameHex(sig, hmacHex(secret, raw)));
  if (!mode) return new Response("Bad signature", { status: 400 });

  const event = JSON.parse(raw);
  const p = event.payload?.payment?.entity;
  if (event.event === "payment.captured" && p?.status === "captured" && p.order_id) await record("razorpay", mode, { ref: p.order_id, paymentId: p.id, amount: p.amount, currency: p.currency });
  return Response.json({ received: true });
}
