import type { DashboardFeed, Locale, SportsMenuFeed } from "@/types/sportbook";
import { BettingDashboard } from "./betting-dashboard";
import { MatchDashboardToolbar } from "./match-dashboard-toolbar";

type MatchDashboardShellProps = {
  locale: Locale;
  feed: DashboardFeed;
  sportsMenu?: SportsMenuFeed;
};

/** P5.7 — toolbar + feed stack for reference-aligned main-column listing. */
export function MatchDashboardShell({
  locale,
  feed,
  sportsMenu,
}: MatchDashboardShellProps) {
  return (
    <div
      className="mt-2 flex flex-col gap-0 overflow-x-clip rounded-lg border border-border-subtle bg-surface-main"
      data-ui="match-dashboard"
    >
      <MatchDashboardToolbar
        locale={locale}
        championships={feed.championships}
        sportsMenu={sportsMenu}
      />
      <div className="overflow-clip rounded-b-lg">
        <BettingDashboard locale={locale} feed={feed} />
      </div>
    </div>
  );
}