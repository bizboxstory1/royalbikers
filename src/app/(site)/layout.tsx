import { SiteHeader } from "@/components/design/SiteChrome";
import { saira } from "@/lib/fonts";

/* Every public page. The header stays in place while only the page below it changes. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${saira.className} relative min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <SiteHeader />
      {children}
    </div>
  );
}
