import type { Metadata } from "next";
import Placeholder from "../../Placeholder";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <Placeholder href="/admin/settings" />;
}
