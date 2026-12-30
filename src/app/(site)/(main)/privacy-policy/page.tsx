import InfoPage, { infoMetadata } from "@/components/pages/InfoPage";

export const generateMetadata = () => infoMetadata("privacy-policy");

export default function Page() {
  return <InfoPage slug="privacy-policy" />;
}
