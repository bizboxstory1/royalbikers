import { WHATSAPP_URL } from "@/components/design/Floating";

const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-20 bg-[#1C2226] sm:h-[5.5rem]" />
      <main className={`${wrap} min-h-[60svh] py-8 sm:py-12`}>{children}</main>
      {/* a short footer: nothing here should get in the way of paying */}
      <footer className="border-t border-[#1C2226]/15">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6`}>
          <p>Stuck, or have a question? We are happy to help.</p>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">
            Message us on WhatsApp
          </a>
        </div>
      </footer>
    </>
  );
}
