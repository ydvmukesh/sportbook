import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";
import enRaw from "@/messages/en.json";

function flattenMessages(
  value: unknown,
  prefix: string,
  out: Record<string, string>,
): void {
  if (typeof value === "string") {
    out[prefix] = value;
    return;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key;
    flattenMessages(child, path, out);
  }
}

function buildCatalog(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      out[key] = value;
    } else {
      flattenMessages(value, key, out);
    }
  }
  return out;
}

const catalogs: Record<Locale, Record<string, string>> = {
  [DEFAULT_LOCALE]: buildCatalog(enRaw as Record<string, unknown>),
};

export function t(locale: Locale, key: string): string {
  const catalog = catalogs[locale];
  return catalog[key] ?? key;
}