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
        "h-[var(--layout-odds-cell-height)] rounded-sm bg-surface-panel",
        compact
          ? "min-w-[var(--layout-odds-cell-width-compact)]"
          : "min-w-[var(--layout-odds-cell-width)]",
        "text-xs",
      )}
      data-ui="match-odds-cell"
      data-empty="true"
      aria-hidden
    >
      {t(locale, "match.oddsEmpty")}
    </span>
  );
}