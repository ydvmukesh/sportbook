import type { DashboardFeed, Locale } from "@/types/sportbook";
import { BettingDashboard } from "./betting-dashboard";
import { MatchDashboardToolbar } from "./match-dashboard-toolbar";

type MatchDashboardShellProps = {
  locale: Locale;
  feed: DashboardFeed;
};

/** P5.7 — toolbar + feed stack for reference-aligned main-column listing. */
export function MatchDashboardShell({ locale, feed }: MatchDashboardShellProps) {
  return (
    <div
      className="mt-sb-2 flex flex-col gap-0 overflow-hidden rounded-sb-sm border border-sb-border-subtle"
      data-sb="match-dashboard"
    >
      <MatchDashboardToolbar locale={locale} />
      <BettingDashboard locale={locale} feed={feed} />
    </div>
  );
}