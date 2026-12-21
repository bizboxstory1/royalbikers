"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2 } from "lucide-react";
import { duplicateTour } from "./actions";

export default function DuplicateButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await duplicateTour(id);
          if (res.ok) router.push(`/admin/tours/${res.id}`);
        })
      }
      className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#1C2226]/5"
      title="Make a copy as a draft"
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Copy className="size-4" />} Copy
    </button>
  );
}
