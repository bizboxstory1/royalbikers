import "server-only";
import mongoose from "mongoose";
import { requireEnv } from "./env";

/*
 * One shared MongoDB connection. In dev, Next.js reloads modules on every
 * change, so the connection is kept on globalThis to avoid opening a new one
 * each time.
 */
type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as typeof globalThis & { _mongoose?: Cache };
const cache: Cache = (g._mongoose ??= { conn: null, promise: null });

export async function connectDB() {
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(requireEnv("MONGODB_URI"), {
    dbName: process.env.MONGODB_DB || "royalbikers",
    bufferCommands: false,
  });
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
