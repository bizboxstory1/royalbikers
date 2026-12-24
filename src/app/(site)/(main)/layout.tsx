import { MainFooter } from "@/components/design/SiteChrome";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="min-h-screen">{children}</div>
      <MainFooter />
    </>
  );
}
