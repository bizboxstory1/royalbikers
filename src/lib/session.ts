/*
 * Admin session token: "<email>.<expiry>.<signature>", signed with HMAC-SHA256
 * using AUTH_SECRET. Uses Web Crypto so it runs in the proxy and on the server.
 */
export const SESSION_COOKIE = "rb_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();
const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function sign(data: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("your_")) {
    throw new Error("AUTH_SECRET is not set. Add a long random value to .env.local.");
  }
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Constant-time string compare. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(email: string) {
  const payload = `${b64url(enc.encode(email))}.${Math.floor(Date.now() / 1000) + SESSION_MAX_AGE}`;
  return `${payload}.${await sign(payload)}`;
}

/** Returns the admin email if the token is valid and not expired, otherwise null. */
export async function verifySessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [user, exp, sig] = token.split(".");
  if (!user || !exp || !sig) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  try {
    if (!same(sig, await sign(`${user}.${exp}`))) return null;
    return new TextDecoder().decode(Uint8Array.from(atob(user.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}
