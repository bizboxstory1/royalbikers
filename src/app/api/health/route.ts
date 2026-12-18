import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { getCloudinary } from "@/lib/cloudinary";

/*
 * Quick setup check: open /api/health to see whether MongoDB and Cloudinary
 * are connected. Remove or protect this before launch.
 */
export async function GET() {
  await connection(); // run on every request, never prerender

  const check = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      return { ok: true };
    } catch (err) {
      // Cloudinary rejects with { error: { message, http_code } } rather than an Error
      const e = err as { message?: string; error?: { message?: string; http_code?: number } };
      return { ok: false, error: e?.error?.message ?? e?.message ?? JSON.stringify(err) };
    }
  };

  const [mongodb, cloudinary] = await Promise.all([
    check(async () => {
      const m = await connectDB();
      await m.connection.db?.admin().ping();
    }),
    check(() => getCloudinary().api.ping()),
  ]);

  return Response.json({ mongodb, cloudinary }, { status: mongodb.ok && cloudinary.ok ? 200 : 500 });
}
