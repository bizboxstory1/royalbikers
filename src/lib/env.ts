import "server-only";

/** Read a required server-side env var, with a clear message when it is missing or still a placeholder. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || /your_|USER:PASSWORD|CLUSTER/.test(value)) {
    throw new Error(`${name} is not set. Add the real value to .env.local (see .env.example).`);
  }
  return value;
}
