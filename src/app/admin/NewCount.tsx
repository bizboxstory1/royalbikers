import { requireAdmin } from "@/lib/auth";
import { countNew } from "@/lib/enquiries/data";

/** Number of unanswered enquiries, shown beside the Enquiries link. */
export default async function NewCount() {
  await requireAdmin();
  const n = await countNew().catch(() => 0);
  if (!n) return null;
  return (
    <span className="ml-auto min-w-6 rounded-full bg-white px-1.5 py-0.5 text-center text-xs font-bold tabular-nums text-[#1C2226]">
      {n}
      <span className="sr-only"> new</span>
    </span>
  );
}
