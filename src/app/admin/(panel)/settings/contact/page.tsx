import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { readContact } from "@/lib/contact/data";
import { display } from "../../../ui";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact details" };

async function Form() {
  await requireAdmin();
  return <ContactForm initial={await readContact()} />;
}

export default function Page() {
  return (
    <div className="max-w-4xl">
      <Link href="/admin/settings" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <h1 className={`${display} mt-3 text-4xl sm:text-6xl`}>Contact details</h1>
      <p className="mb-6 mt-2 text-[#1C2226]/65">Shown in the footer, on every WhatsApp button and in what Google reads about the business.</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Form />
      </Suspense>
    </div>
  );
}
