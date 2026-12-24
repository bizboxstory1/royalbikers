import type { PublicBooking } from "@/lib/bookings/data";

const day = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
export const dates = (a: string, b: string) => `${day(a, { day: "numeric", month: "short" })} to ${day(b, { day: "numeric", month: "short", year: "numeric" })}`;

export function Badge({ b }: { b: Pick<PublicBooking, "status" | "paid" | "total" | "test"> }) {
  const [text, look] = b.status === "cancelled" ? ["Cancelled", "bg-[#1C2226]/10"] : b.status === "pending" ? ["Not paid", "bg-[#1C2226]/10"] : b.paid >= b.total ? ["Paid", "bg-[#1E3B34] text-white"] : ["Deposit paid", "bg-[#EF7F1A]"];
  return (
    <span className="flex shrink-0 flex-wrap justify-end gap-1.5 text-xs font-bold">
      {b.test && <span className="rounded-full bg-[#F4B223] px-2.5 py-1">Test</span>}
      <span className={`rounded-full px-2.5 py-1 ${look}`}>{text}</span>
    </span>
  );
}
