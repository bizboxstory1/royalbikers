import InfoPage, { infoMetadata } from "@/components/pages/InfoPage";

export const generateMetadata = () => infoMetadata("refund-policy");

export default function Page() {
  return <InfoPage slug="refund-policy" />;
}
