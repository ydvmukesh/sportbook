import type { DashboardFeed, Locale, SportsMenuFeed } from "@/types/sportbook";
import { BettingDashboardWithRail } from "@/components/dashboard/betting-dashboard-with-rail";
import { MatchDashboardToolbar } from "./match-dashboard-toolbar";
import { MatchFeedEmptyState } from "./match-feed-empty-state";

type MatchDashboardShellProps = {
  locale: Locale;
  feed: DashboardFeed;
  sportsMenu?: SportsMenuFeed;
  liveStreamOnly?: boolean;
  onResetFilters?: () => void;
};

/** P5.7 — toolbar + feed stack for reference-aligned main-column listing. */
export function MatchDashboardShell({
  locale,
  feed,
  sportsMenu,
  liveStreamOnly = false,
  onResetFilters,
}: MatchDashboardShellProps) {
  return (
    <div
      className="@container/feed mt-1 flex flex-col gap-0 overflow-x-clip rounded-lg border border-border-subtle bg-surface-main"
      data-ui="match-dashboard"
    >
      <MatchDashboardToolbar
        locale={locale}
        championships={feed.championships}
        sportsMenu={sportsMenu}
      />
      {feed.championships.length === 0 ? (
        <MatchFeedEmptyState
          locale={locale}
          liveStreamOnly={liveStreamOnly}
          onReset={onResetFilters ?? (() => { })}
        />
      ) : (
        <BettingDashboardWithRail locale={locale} feed={feed} />
      )}
    </div>
  );
}