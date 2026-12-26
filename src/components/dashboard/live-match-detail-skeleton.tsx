import { SbLoadingDots } from "@/components/ui/sb-loading-dots";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const SKELETON_MARKET_CARDS = [0, 1, 2, 3, 4, 5] as const;

/** Skeleton matching `EventMarketsDrawer` (toolbar + 2-column market cards + sub-section bars). */
export function EventMarketsDrawerSkeleton({
  variant = "detail",
}: {
  variant?: "drawer" | "detail";
}) {
  const isDetail = variant === "detail";

  return (
    <div
      data-ui="event-markets-drawer-skeleton"
      className={cn(
        "bg-border-list",
        isDetail ? "rounded-lg" : "border-b border-border-list",
      )}
    >
      <div
        className={cn(
          "flex min-h-[2.25rem] items-center justify-between gap-2 bg-nav-mid px-3",
          isDetail ? "rounded-t-lg" : "border-t border-black/50",
        )}
      >
        <div className="flex items-center gap-4">
          {isDetail ? (
            <div className="h-3.5 w-24 animate-pulse rounded-sm bg-white/25" />
          ) : null}
          <div className="h-3.5 w-24 animate-pulse rounded-sm bg-white/30" />
          <div className="h-3.5 w-24 animate-pulse rounded-sm bg-white/20" />
          <div className="h-3.5 w-18 animate-pulse rounded-sm bg-white/20" />
        </div>
        <div className="flex items-center gap-2">
          {isDetail ? (
            <>
              <div className="size-5 animate-pulse rounded-sm bg-white/20" />
              <div className="size-5 animate-pulse rounded-sm bg-white/20" />
            </>
          ) : null}
          <div className="size-6 animate-pulse rounded-md bg-white/20" />
          <div className="size-6 animate-pulse rounded-sm bg-white/20" />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 p-2.5">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {SKELETON_MARKET_CARDS.map((cardIdx) => (
            <div
              key={cardIdx}
              className="overflow-hidden rounded-md border border-border-list bg-surface-main"
            >
              <div className="flex h-7 items-center justify-between bg-champ-head px-2.5">
                <div className="h-3 w-36 animate-pulse rounded-sm bg-sidebar-row-active" />
                <div className="size-3 animate-pulse rounded-sm bg-sidebar-row-active" />
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1.5">
                <div className="h-control animate-pulse rounded-sm bg-champ-head/65" />
                <div className="h-control animate-pulse rounded-sm bg-champ-head/65" />
              </div>
            </div>
          ))}
        </div>

        <div className="h-8 animate-pulse rounded-md bg-nav-mid/70" />
        <div className="h-8 animate-pulse rounded-md bg-nav-mid/70" />
      </div>
    </div>
  );
}

/** Suspense/loading placeholder aligned with `LiveMatchDetailView` + `EventMarketsDrawer`. */
export function LiveMatchDetailSkeleton({ locale }: { locale: Locale }) {
  return (
    <section
      data-ui="live-match-detail-skeleton"
      className="flex flex-col gap-2"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <div className="rounded-lg">
        <div className="flex min-h-8 items-center justify-between gap-2 rounded-t-lg bg-primary px-3">
          <div className="flex items-center gap-3">
            <div className="h-3.5 w-20 animate-pulse rounded-sm bg-white/25" />
            <div className="h-3.5 w-14 animate-pulse rounded-sm bg-white/25" />
            <div className="h-3.5 w-12 animate-pulse rounded-sm bg-white/30" />
          </div>
          <div className="flex items-center gap-2">
            <div className="size-5 animate-pulse rounded-sm bg-white/20" />
            <div className="h-6 w-36 animate-pulse rounded-md bg-white/20" />
          </div>
        </div>

        <div
          className="flex h-[14.5rem] items-center justify-center rounded-b-lg text-text-on-nav"
          style={{ background: "var(--gradient-scoreboard-backdrop)" }}
        >
          <SbLoadingDots
            ariaHidden
            dotClassName="size-2.5"
            className="gap-2 text-text-on-nav"
          />
        </div>
      </div>

      <EventMarketsDrawerSkeleton variant="detail" />
    </section>
  );
}
