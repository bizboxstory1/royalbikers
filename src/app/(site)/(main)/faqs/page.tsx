import InfoPage, { infoMetadata } from "@/components/pages/InfoPage";

export const generateMetadata = () => infoMetadata("faqs");

export default function Page() {
  return <InfoPage slug="faqs" />;
}
