import { connection } from "next/server";
import { CheckCircle2, XCircle } from "lucide-react";
import { connectDB } from "@/lib/db";
import { getCloudinary } from "@/lib/cloudinary";

async function ok(fn: () => Promise<unknown>) {
  try {
    await fn();
    return true;
  } catch {
    return false;
  }
}

/** Live check of the services the admin depends on. */
export default async function Status() {
  await connection();
  const [db, media] = await Promise.all([
    ok(async () => (await connectDB()).connection.db?.admin().ping()),
    ok(() => getCloudinary().api.ping()),
  ]);
  const rows = [
    { name: "Database", up: db, note: db ? "Connected" : "Not connected. Check MONGODB_URI and Atlas Network Access." },
    { name: "Image storage", up: media, note: media ? "Connected" : "Not connected. Check the Cloudinary keys." },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {rows.map((r) => (
        <li key={r.name} className="flex items-start gap-3 rounded-2xl bg-white p-5">
          {r.up ? <CheckCircle2 className="size-6 shrink-0 text-[#1E7A4C]" /> : <XCircle className="size-6 shrink-0 text-[#B3261E]" />}
          <div>
            <p className="font-bold">{r.name}</p>
            <p className="text-sm text-[#1C2226]/65">{r.note}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
