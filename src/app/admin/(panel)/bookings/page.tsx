import type { Metadata } from "next";
import Placeholder from "../../Placeholder";

export const metadata: Metadata = { title: "Bookings" };

export default function Page() {
  return <Placeholder href="/admin/bookings" />;
}
