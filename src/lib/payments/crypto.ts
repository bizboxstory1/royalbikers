import "server-only";
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { requireEnv } from "@/lib/env";

/* Payment secrets are stored encrypted (AES-256-GCM). The key comes from AUTH_SECRET,
   so a copy of the database alone is not enough to read them. */
const key = () => Buffer.from(hkdfSync("sha256", requireEnv("AUTH_SECRET"), "royal-bikers", "payment-keys", 32));

export function seal(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

/** null when it was saved with a different AUTH_SECRET. */
export function open(sealed: string | undefined | null): string | null {
  if (!sealed) return "";
  try {
    const b = Buffer.from(sealed, "base64url");
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export const hmacHex = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest("hex");
export function sameHex(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
