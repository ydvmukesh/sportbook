import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchMoreMarketsProps = {
  locale: Locale;
  count: number;
};

export function MatchMoreMarkets({ locale, count }: MatchMoreMarketsProps) {
  return (
    <button
      type="button"
      data-ui="match-odds-more"
      tabIndex={-1}
      aria-label={t(locale, "match.normal.moreMarkets")}
      className={cn(
        "flex w-full cursor-pointer items-center justify-center",
        "h-odds-cell border-0 border-l border-border-list bg-transparent p-0 pl-2",
        "text-sm font-medium text-nav-mid underline",
        "rounded-none",
      )}
    >
      +{count}
    </button>
  );
}