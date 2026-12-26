import Link from "next/link";
import { display } from "../ui";

/** Shown inside the admin when something was deleted or the link is wrong. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>This isn&apos;t here any more</h1>
      <p className="mt-2 text-lg text-[#1C2226]/65">It has been deleted, or the link is wrong.</p>
      <Link href="/admin" className="mt-6 inline-block rounded-xl bg-[#1C2226] px-5 py-3 font-bold text-white hover:bg-black">
        Go to the dashboard
      </Link>
    </div>
  );
}
