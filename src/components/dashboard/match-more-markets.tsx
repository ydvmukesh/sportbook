import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchMoreMarketsProps = {
  locale: Locale;
  count: number;
  hasNew?: boolean;
};

export function MatchMoreMarkets({
  locale,
  count,
  hasNew = false,
}: MatchMoreMarketsProps) {
  const label = t(locale, "match.normal.showAllMarkets");

  return (
    <SbTooltip content={label}>
      <button
        type="button"
        data-ui="match-odds-more"
        tabIndex={-1}
        aria-label={label}
        className={cn(
          "group flex h-full w-full cursor-pointer items-center justify-center",
          "border-0 bg-transparent p-0 transition-colors",
          "text-sm font-medium text-nav-mid underline",
          "hover:bg-nav-mid hover:text-white",
          "rounded-none",
        )}
      >
        <span className="relative inline-flex items-center">
          +{count}
          {hasNew ? (
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-1 size-1.5 rounded-full bg-score-live group-hover:bg-white"
            />
          ) : null}
        </span>
      </button>
    </SbTooltip>
  );
}