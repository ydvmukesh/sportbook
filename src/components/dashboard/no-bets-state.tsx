import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type NoBetsStateProps = {
  locale: Locale;
  roundedBottom?: boolean;
};

/** Empty markets state when no bets or matching markets are available for the selected event. */
export function NoBetsState({
  locale,
  roundedBottom = true,
}: NoBetsStateProps) {
  return (
    <div
      data-ui="no-bets-state"
      className={`flex min-h-[340px] flex-col items-center justify-center bg-white px-4 py-16 text-center${roundedBottom ? " rounded-b-lg" : ""}`}
    >
      <p className="m-0 text-base font-bold text-text-primary">
        {t(locale, "match.normal.noBetsTitle")}
      </p>
      <p className="m-0 mt-1.5 text-md font-normal text-nav-mid">
        {t(locale, "match.normal.noBetsSubtitle")}
      </p>
    </div>
  );
}
