import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminGateways } from "@/lib/payments/settings";
import { SITE_URL } from "@/lib/site";
import { display } from "../../../ui";
import GatewayForm from "./GatewayForm";

export const metadata: Metadata = { title: "Payments" };

async function Forms() {
  await requireAdmin();
  return (
    <>
      {(await adminGateways()).map((g) => (
        <GatewayForm key={g.key} g={g} webhookUrl={`${SITE_URL}/api/payments/${g.key}`} />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <div className="max-w-4xl">
      <Link href="/admin/settings" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <h1 className={`${display} mt-2 text-4xl sm:text-6xl`}>Payments</h1>
      <p className="mt-2 max-w-2xl text-[#1C2226]/65">Paste your keys here to take bookings online. They are encrypted when saved and never shown in full again.</p>
      <div className="mt-6 grid grid-cols-1 gap-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
          <Forms />
        </Suspense>
      </div>
    </div>
  );
}
