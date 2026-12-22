import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchOddsEmptyStateProps = {
  locale: Locale;
  compact?: boolean;
};

export function MatchOddsEmptyState({
  locale,
  compact = false,
}: MatchOddsEmptyStateProps) {
  return (
    <span
      className={cn(
        "flex w-full cursor-default items-center justify-center font-medium text-text-muted",
        "h-odds-cell rounded-md bg-border-list",
        compact ? "min-w-0" : "min-w-odds-cell",
        "text-sm",
      )}
      data-ui="match-odds-cell"
      data-empty="true"
      aria-hidden
    >
      {t(locale, "match.normal.oddsEmpty")}
    </span>
  );
}