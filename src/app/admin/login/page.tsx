import Image from "@/components/Image";
import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./LoginForm";
import { display } from "../ui";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[#1C2226] lg:block">
        <Image src="/photos/leh.jpg" width={900} height={675} sizes="(min-width: 1024px) 60vw, 1px" loading="eager" alt="" className="absolute inset-0 size-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2226] via-transparent to-transparent" />
        <p className={`${display} absolute bottom-12 left-12 max-w-md text-6xl leading-[0.9] text-white`}>Keep the tours, dates and riders in order.</p>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-11 w-auto" />
          <h1 className={`${display} mt-10 text-5xl`}>Admin sign in</h1>
          <p className="mt-2 text-[#1C2226]/65">For the Royal Bikers team only.</p>
          <div className="mt-8">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
