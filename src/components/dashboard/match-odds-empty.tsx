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
        "flex cursor-default items-center justify-center font-medium text-text-muted",
        "h-odds-cell rounded-sm bg-surface-panel",
        compact ? "min-w-odds-cell-compact" : "min-w-odds-cell",
        "text-xs",
      )}
      data-ui="match-odds-cell"
      data-empty="true"
      aria-hidden
    >
      {t(locale, "match.normal.oddsEmpty")}
    </span>
  );
}