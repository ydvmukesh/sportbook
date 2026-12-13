import type { DashboardFeed, Locale } from "@/types/sportbook";
import { ChampionshipGroup } from "./championship-group";

type BettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
};

export function BettingDashboard({ locale, feed }: BettingDashboardProps) {
  return (
    <div
      className="flex flex-col gap-0 bg-surface-main p-0 text-sm"
      data-ui="match-feed"
    >
      {feed.championships.map((championship) => (
        <ChampionshipGroup
          key={championship.id}
          locale={locale}
          championship={championship}
        />
      ))}
    </div>
  );
}