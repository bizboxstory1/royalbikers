import InfoPage, { infoMetadata } from "@/components/pages/InfoPage";

export const generateMetadata = () => infoMetadata("payment-default-and-cancellation-policy");

export default function Page() {
  return <InfoPage slug="payment-default-and-cancellation-policy" />;
}
