import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

/** Suspense placeholder aligned with `live-match-detail` card geometry. */
export function LiveMatchDetailSkeleton({ locale }: { locale: Locale }) {
  return (
    <section
      data-ui="live-match-detail-skeleton"
      className="flex flex-col gap-2"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <div className="overflow-hidden rounded-lg border border-border-list bg-surface-main">
        <div className="h-10 animate-pulse bg-nav-mid/50" />
        <div className="flex flex-col gap-3 p-3">
          <div className="h-24 animate-pulse rounded-md bg-champ-head" />
          <div className="h-4 w-2/3 animate-pulse rounded-sm bg-champ-head" />
        </div>
      </div>
    </section>
  );
}