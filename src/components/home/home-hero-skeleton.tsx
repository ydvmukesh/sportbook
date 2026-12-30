import { t } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

const GAME_CARD_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

/** Skeleton matching `HomeHeroBlock` (`h-hero` banner + `GameCardsStrip` cards). */
export function HomeHeroSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      className="-mx-2 bg-page px-2 pb-2 md:-mx-3 md:px-3 md:pb-2.5 lg:mx-0 lg:px-0"
      data-ui="main-hero-skeleton"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <div className="mb-2 h-hero min-h-hero animate-pulse rounded-md bg-primary-hover/60" />
      <div className="flex gap-2 overflow-hidden pb-2.5">
        {GAME_CARD_PLACEHOLDERS.map((item) => (
          <div
            key={item}
            className="flex w-[calc((100%-0.5rem)/2)] shrink-0 flex-col overflow-hidden rounded-lg bg-primary-hover sm:w-[11.875rem]"
          >
            <div className="aspect-[190/102] w-full animate-pulse bg-white/10" />
            <div className="flex justify-center px-2 py-1.5">
              <div className="h-3 w-20 animate-pulse rounded-sm bg-white/15" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
