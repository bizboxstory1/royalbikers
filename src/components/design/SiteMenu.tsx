import { Archivo } from "next/font/google";
import LocaleSwitch from "@/components/locale/LocaleSwitch";
import { getContact } from "@/lib/contact/data";
import FullMenu from "./FullMenu";

/* The menu from option 3 (Survey map), shared by every design. */
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });
const wide = `${archivo.className} [font-stretch:125%] font-extrabold tracking-[-0.02em]`;

export default async function SiteMenu({ trigger = "light", locale = true }: { trigger?: "light" | "dark"; locale?: boolean }) {
  const c = await getContact();
  const menu = (
    <FullMenu
      phone={c.indiaPhone || c.ukPhone || c.whatsapp}
      theme={{
        panel: `bg-[#F4F7F6] text-[#13201C] ${archivo.className}`,
        link: `${wide} text-2xl sm:text-6xl group-hover:text-[#1E3B34] group-hover:underline decoration-[#EF7F1A] decoration-4 underline-offset-8`,
        tile: "rounded-full border-2 border-[#1E3B34] text-[#1E3B34] transition-colors group-hover:bg-[#1E3B34] group-hover:text-white",
        note: "text-[#13201C]/60 text-sm sm:text-base",
        accent: "bg-[#1E3B34] text-white",
      }}
      triggerClass={`${wide} rounded-full px-5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 ${
        trigger === "light" ? "bg-white text-[#13201C] focus-visible:outline-white" : "bg-[#13201C] text-white"
      }`}
      triggerLabel="Menu"
    />
  );
  if (!locale) return menu;
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <LocaleSwitch trigger={trigger === "light" ? "glass" : "light"} />
      {menu}
    </div>
  );
}
