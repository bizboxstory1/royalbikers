import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { sections } from "./sections";
import { display } from "./ui";

/** Screen for a section that isn't built yet: says what it will do. */
export default function Placeholder({ href }: { href: string }) {
  const s = sections.find((x) => x.href === href);
  if (!s) notFound();
  return (
    <div className="max-w-3xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>{s.label}</h1>
      <p className="mt-2 text-[#1C2226]/65">{s.about}</p>
      <div className="mt-8 rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-6 sm:p-8">
        <p className="flex items-center gap-2 font-bold">
          <Construction className="size-5 text-[#EF7F1A]" /> This screen is being built
        </p>
        {s.plan && (
          <>
            <p className="mt-4 text-sm text-[#1C2226]/65">You will be able to manage:</p>
            <ul className="mt-2 grid gap-1.5">
              {s.plan.map((p) => (
                <li key={p} className="flex gap-2.5">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#EF7F1A]" />
                  {p}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
