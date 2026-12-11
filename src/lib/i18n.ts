import type { Locale } from "@/types/sportbook";
import en from "@/messages/en.json";

const catalogs: Record<Locale, Record<string, string>> = {
  en,
};

export function t(locale: Locale, key: string): string {
  const catalog = catalogs[locale];
  return catalog[key] ?? key;
}