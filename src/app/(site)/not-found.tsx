import Link from "@/components/Link";

export default function NotFound() {
  return (
    <section className="min-h-screen bg-[#1C2226] text-white">
      <div className="mx-auto w-full max-w-[90rem] px-4 pb-16 pt-40 sm:px-8">
        <h1 className="text-[clamp(2.1rem,7vw,6rem)] font-extrabold italic leading-[0.88] tracking-[-0.01em] [font-stretch:62%]">This road ends here</h1>
        <p className="mt-4 max-w-xl text-lg text-white/80">The page you were looking for has moved or no longer exists.</p>
        <Link href="/tours" className="mt-7 inline-block rounded-full bg-[#EF7F1A] px-6 py-3.5 font-bold text-white hover:bg-[#d96f10]">
          See all tours
        </Link>
      </div>
    </section>
  );
}
