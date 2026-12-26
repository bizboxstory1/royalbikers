"use client";

import type { Pay } from "@/lib/bookings/actions";

type RazorpayWindow = Window & { Razorpay?: new (o: Record<string, unknown>) => { open: () => void } };

const loadRazorpay = () =>
  new Promise<void>((done, fail) => {
    if ((window as RazorpayWindow).Razorpay) return done();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => done();
    s.onerror = () => {
      s.remove();
      fail(new Error("blocked"));
    };
    document.head.append(s);
  });

/** Sends the customer to pay. Stripe is its own page; Razorpay opens over ours. Then calls `then` with the page to show. */
export async function goPay(pay: Pay, then: (href: string) => void) {
  const page = `/booking/${pay.token}`;
  if (pay.url) return window.location.assign(pay.url);
  try {
    await loadRazorpay();
  } catch {
    return then(`${page}?blocked=1`);
  }
  const R = (window as RazorpayWindow).Razorpay!;
  new R({
    ...pay.razorpay,
    name: "Royal Bikers",
    image: `${window.location.origin}/brand/logo.png`,
    theme: { color: "#EF7F1A" },
    // only used when the browser blocks the popup and Razorpay has to leave this page
    callback_url: `${window.location.origin}/api/payments/razorpay/return?t=${encodeURIComponent(pay.token)}`,
    handler: () => then(`${page}?paid=1`),
    modal: { ondismiss: () => then(page), confirm_close: true },
  }).open();
}
