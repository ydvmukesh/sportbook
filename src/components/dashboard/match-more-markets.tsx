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
        "flex min-w-odds-more cursor-default items-center justify-center",
        "h-odds-cell border-0 bg-transparent p-0",
        "text-xs font-semibold text-odds-value hover:underline",
        "rounded-sm",
      )}
    >
      +{count}
    </button>
  );
}