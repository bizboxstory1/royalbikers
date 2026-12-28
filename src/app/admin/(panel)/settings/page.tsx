import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, CreditCard, Languages, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { providerName, translationKey } from "@/lib/i18n/provider";
import { activeGateways } from "@/lib/payments/settings";
import { gatewayName } from "@/lib/payments/types";
import { display } from "../../ui";

export const metadata: Metadata = { title: "Settings" };

async function PaymentState() {
  await requireAdmin();
  const on = await activeGateways();
  return <>{on.length ? on.map((g) => `${gatewayName(g.key)} is on${g.test ? " (test)" : ""}`).join(", ") : "Not set up yet. Customers can only send enquiries."}</>;
}

async function LanguageState() {
  await requireAdmin();
  const key = await translationKey();
  return <>{key ? `${providerName(key)} translates tours and blog posts` : "Tours and blog posts are still in English only."}</>;
}

export default function Page() {
  return (
    <div className="max-w-3xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Settings</h1>
      <Link href="/admin/settings/contact" className="mt-6 flex items-center gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EF7F1A]">
          <Phone className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">Contact details</span>
          <span className="block text-[#1C2226]/65">WhatsApp, phones, email, addresses and social pages</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-[#1C2226]/45" />
      </Link>
      <Link href="/admin/settings/payments" className="mt-3 flex items-center gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EF7F1A]">
          <CreditCard className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">Payments</span>
          <span className="block text-[#1C2226]/65">
            <Suspense fallback="Razorpay and Stripe keys">
              <PaymentState />
            </Suspense>
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-[#1C2226]/45" />
      </Link>
      <Link href="/admin/settings/languages" className="mt-3 flex items-center gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EF7F1A]">
          <Languages className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">Languages</span>
          <span className="block text-[#1C2226]/65">
            <Suspense fallback="English, German, French and Spanish">
              <LanguageState />
            </Suspense>
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-[#1C2226]/45" />
      </Link>
    </div>
  );
}
