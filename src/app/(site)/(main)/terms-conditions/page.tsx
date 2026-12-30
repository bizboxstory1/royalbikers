import InfoPage, { infoMetadata } from "@/components/pages/InfoPage";

export const generateMetadata = () => infoMetadata("terms-conditions");

export default function Page() {
  return <InfoPage slug="terms-conditions" />;
}
