/**
 * Supported UI locales. English is the only enabled locale today.
 * Do not add languages here until catalogs and owner approval exist.
 */

export const SUPPORTED_LOCALES = ["en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = SUPPORTED_LOCALES[0];

export function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/** Build `/{locale}/...` from the locale registry. Homepage stays `/`. */
export function buildLocalePath(locale: Locale, ...segments: string[]): string {
  const cleaned = segments.filter((segment) => segment.length > 0);
  return `/${[locale, ...cleaned].join("/")}`;
}
