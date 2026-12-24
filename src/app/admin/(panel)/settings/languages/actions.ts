"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { machineTranslate, providerName, translationKey } from "@/lib/i18n/provider";
import { seal } from "@/lib/payments/crypto";
import { ServiceKey } from "@/models/Translation";

export type LanguageResult = { ok: boolean; message: string };

/** Tries the key first, so a wrong one is never saved. An empty box tests the saved key. */
export async function saveTranslationKey(input: string): Promise<LanguageResult> {
  const { email } = await requireAdmin();
  const typed = String(input).trim().slice(0, 300);
  const key = typed || (await translationKey());
  if (!key) return { ok: false, message: "Paste a key first." };
  if (/\s/.test(key)) return { ok: false, message: "Remove the spaces from this key." };
  let sample = "";
  try {
    [sample] = await machineTranslate(key, ["Good morning, riders"], "de");
  } catch (err) {
    return { ok: false, message: `${typed ? "Not saved. " : ""}${providerName(key)} refused the key: ${(err as Error).message}` };
  }
  if (typed) {
    await connectDB();
    await ServiceKey.updateOne({ name: "translation" }, { secret: seal(typed), updatedBy: email }, { upsert: true });
  }
  refresh();
  return { ok: true, message: `${providerName(key)} is working: "Good morning, riders" is "${sample}" in German.` };
}

export async function removeTranslationKey(): Promise<LanguageResult> {
  await requireAdmin();
  await connectDB();
  await ServiceKey.deleteOne({ name: "translation" });
  refresh();
  return { ok: true, message: "Key removed. Texts that are already translated stay." };
}
