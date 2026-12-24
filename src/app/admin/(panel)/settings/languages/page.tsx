import Image from "@/components/Image";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { LANGS } from "@/lib/i18n/languages";
import { translationKey } from "@/lib/i18n/provider";
import { Translation } from "@/models/Translation";
import { display } from "../../../ui";
import KeyForm from "./KeyForm";

export const metadata: Metadata = { title: "Languages" };

async function Body() {
  await requireAdmin();
  const key = await translationKey();
  await connectDB();
  const counts = await Translation.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$lang", n: { $sum: 1 } } }]);
  return (
    <>
      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {LANGS.map((l) => (
          <li key={l.key} className="flex items-center gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4">
            <Image src={`/flags/${l.flag}.svg`} width={32} height={24} alt="" className="h-6 w-8 rounded object-cover ring-1 ring-black/15" />
            <span>
              <span className="block font-bold">{l.name}</span>
              <span className="text-sm text-[#1C2226]/65">{l.key === "en" ? "What you write in the admin" : `${(counts.find((c) => c._id === l.key)?.n ?? 0).toLocaleString("en-GB")} tour and blog texts translated`}</span>
            </span>
          </li>
        ))}
      </ul>
      <section className="mt-5 rounded-2xl border border-[#1C2226]/10 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold">Translate tours and blog posts</h2>
        <p className="mt-1 max-w-2xl text-[#1C2226]/65">Menus, buttons and forms are already translated. For your own texts, add a key from DeepL or Google Cloud Translation. You keep writing in English: each text is translated when someone first opens the page in that language, and again after you change it.</p>
        {key === null && <p className="mt-4 rounded-xl bg-[#FBE6B4] p-3 font-medium">The saved key can&apos;t be read on this site, because AUTH_SECRET is different here. Paste it again.</p>}
        <KeyForm saved={key ? key.slice(-4) : ""} />
      </section>
    </>
  );
}

export default function Page() {
  return (
    <div className="max-w-4xl">
      <Link href="/admin/settings" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <h1 className={`${display} mb-6 mt-2 text-4xl sm:text-6xl`}>Languages</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Body />
      </Suspense>
    </div>
  );
}
