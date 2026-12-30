import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type NoBetsStateProps = {
  locale: Locale;
  roundedBottom?: boolean;
  title?: string;
  subtitle?: string;
};

/** Empty markets state when no bets or matching filter results are available for the selected event. */
export function NoBetsState({
  locale,
  roundedBottom = true,
  title,
  subtitle,
}: NoBetsStateProps) {
  return (
    <div
      data-ui="no-bets-state"
      className={`flex min-h-[21.25rem] flex-col items-center justify-center bg-white px-4 py-16 text-center${roundedBottom ? " rounded-b-lg" : ""}`}
    >
      <p className="m-0 text-base font-bold text-text-primary">
        {title ?? t(locale, "match.normal.noBetsTitle")}
      </p>
      <p className="m-0 mt-1.5 text-md font-normal text-nav-mid">
        {subtitle ?? t(locale, "match.normal.noBetsSubtitle")}
      </p>
    </div>
  );
}
