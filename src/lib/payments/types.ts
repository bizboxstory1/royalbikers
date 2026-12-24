import type { Currency } from "@/lib/tours/schema";

/* Safe for the browser: no keys in here. */
export const GATEWAYS = [
  { key: "stripe", name: "Stripe", pays: "Card, Apple Pay or Google Pay" },
  { key: "razorpay", name: "Razorpay", pays: "Card, UPI or net banking" },
] as const;
export type GatewayKey = (typeof GATEWAYS)[number]["key"];
export type Mode = "test" | "live";
export const isGateway = (v: unknown): v is GatewayKey => GATEWAYS.some((g) => g.key === v);
export const gatewayName = (k: string) => GATEWAYS.find((g) => g.key === k)?.name ?? k;

/** A gateway customers can use right now. */
export type PublicGateway = { key: GatewayKey; test: boolean; currencies: Currency[] };

/** What the admin sees. Secrets are only ever shown as their last four characters. */
export type AdminKeys = { keyId: string; secret: string; webhook: string; broken: boolean };
export type AdminGateway = { key: GatewayKey; enabled: boolean; mode: Mode; currencies: Currency[]; test: AdminKeys; live: AdminKeys; updatedBy: string; updatedAt: string };
export type KeysInput = { keyId: string; secret: string; webhook: string };
export type GatewayInput = { enabled: boolean; mode: Mode; currencies: Currency[]; test: KeysInput; live: KeysInput };
