import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type SkipLinkProps = {
  locale: Locale;
};

export function SkipLink({ locale }: SkipLinkProps) {
  return (
    <a
      href="#main-content"
      className="absolute -left-[624.9375rem] z-[100] rounded-sm bg-surface-main px-4 py-2 font-semibold text-text-primary shadow-md focus:left-4 focus:top-4"
    >
      {t(locale, "a11y.normal.skipToMain")}
    </a>
  );
}