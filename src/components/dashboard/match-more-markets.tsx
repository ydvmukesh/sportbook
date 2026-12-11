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
      data-sb="match-odds-more"
      tabIndex={-1}
      aria-label={t(locale, "match.moreMarkets")}
      className={cn(
        "flex min-w-[var(--sb-layout-odds-more-width)] cursor-default items-center justify-center",
        "h-[var(--sb-layout-odds-cell-height)] border-0 bg-transparent p-0",
        "text-sb-xs font-sb-semibold text-sb-odds-value hover:underline",
        "rounded-sb-sm",
      )}
    >
      +{count}
    </button>
  );
}