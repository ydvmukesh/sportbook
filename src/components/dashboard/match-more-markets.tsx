import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchMoreMarketsProps = {
  locale: Locale;
  count: number;
  hasNew?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
};

export function MatchMoreMarkets({
  locale,
  count,
  hasNew = false,
  expanded = false,
  onToggle,
}: MatchMoreMarketsProps) {
  const label = t(locale, "match.normal.showAllMarkets");

  return (
    <SbTooltip content={label}>
      <button
        type="button"
        data-ui="match-odds-more"
        aria-expanded={expanded}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          "group flex h-full w-full cursor-pointer items-center justify-center",
          "border-0 p-0 transition-colors",
          "text-sm font-medium underline",
          expanded
            ? "bg-nav-mid text-text-on-nav"
            : "bg-transparent text-nav-mid hover:bg-nav-mid hover:text-text-on-nav",
          "rounded-none",
        )}
      >
        <span className="relative inline-flex items-center">
          +{count}
          {hasNew ? (
            <span
              aria-hidden="true"
              className={cn(
                "absolute -right-2 -top-1 size-1.5 rounded-full",
                expanded ? "bg-surface-main" : "bg-score-live group-hover:bg-surface-main",
              )}
            />
          ) : null}
        </span>
      </button>
    </SbTooltip>
  );
}