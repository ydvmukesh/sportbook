import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchOddsEmptyProps = {
  locale: Locale;
  compact?: boolean;
};

export function MatchOddsEmpty({ locale, compact = false }: MatchOddsEmptyProps) {
  return (
    <span
      className={cn(
        "flex cursor-default items-center justify-center font-sb-medium text-sb-text-muted",
        "h-[var(--sb-layout-odds-cell-height)] rounded-sb-sm bg-sb-surface-panel",
        compact
          ? "min-w-[var(--sb-layout-odds-cell-width-compact)]"
          : "min-w-[var(--sb-layout-odds-cell-width)]",
        "text-sb-xs",
      )}
      data-sb="match-odds-cell"
      data-sb-empty="true"
      aria-hidden
    >
      {t(locale, "match.oddsEmpty")}
    </span>
  );
}