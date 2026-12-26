/**
 * Where Razorpay sends the customer when it had to leave our page to take the payment, which happens
 * when popups are blocked. It proves nothing by itself: the booking page asks Razorpay what was paid.
 */
export async function POST(req: Request) {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  if (!/^[\w-]{10,100}$/.test(token)) return new Response(null, { status: 303, headers: { location: "/" } });
  const form = await req.formData().catch(() => null);
  const paid = form?.has("razorpay_payment_id") && !form.has("error[code]");
  return new Response(null, { status: 303, headers: { location: `/booking/${token}${paid ? "?paid=1" : ""}` } });
}
