"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { login, type LoginState } from "../actions";

export default function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const field = "mt-1.5 w-full rounded-xl border border-[#1C2226]/15 bg-white px-4 py-3 outline-none transition focus:border-[#EF7F1A] focus:ring-4 focus:ring-[#EF7F1A]/20";

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-semibold">
        Email
        <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Password
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-xl bg-[#7B1E2A]/10 px-4 py-3 text-sm font-semibold text-[#7B1E2A]">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#1C2226] py-3.5 font-bold text-white transition hover:bg-[#EF7F1A] hover:text-[#1C2226] disabled:opacity-60">
        {pending && <LoaderCircle className="size-5 animate-spin" />}
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
